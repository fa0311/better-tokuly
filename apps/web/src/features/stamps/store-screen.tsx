import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import type { stamp } from "@tokuly/api";
import { type Section, stampQueries } from "@tokuly/core/stamps";
import { BadgeCheck, ChevronRight, LibraryBig, Palette } from "lucide-react";
import { type ComponentType, useState } from "react";
import { Heading } from "#/components/ui/block";
import { FitText } from "#/components/ui/fit-text";
import { NotRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SearchField } from "#/components/ui/search-field";
import { BalancePill } from "#/features/wallet";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { storeClient } from "./api";
import { PackCard, PackRow, TagPill } from "./parts";

/** The stamp store's front page: search, shortcuts, and the featured, popular and new shelves. */
export function StoreScreen() {
  const { t } = useTranslation("stamps");
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const home = useQuery(stampQueries.storeHome(storeClient));
  const data = home.data;
  const empty = data && data.featured.length + data.popular.length + data.newest.length === 0;

  return (
    <Page title={t("common:nav.stampsAndEmoji")} section="stamps" actions={<BalancePill />}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchField
            className="md:flex-1"
            value={query}
            onChange={setQuery}
            placeholder={t("search.placeholder")}
            onSubmit={() =>
              query.trim() && navigate({ to: "/stamps/browse", search: { q: query.trim() } })
            }
          />
          <div className="grid grid-cols-2 gap-3 md:w-[26rem]">
            <Shortcut
              to="/stamps/library"
              icon={LibraryBig}
              tint="bg-sky"
              label={t("shortcuts.library")}
              hint={t("shortcuts.libraryHint")}
            />
            <Shortcut
              to="/stamps/studio"
              icon={Palette}
              tint="bg-pink"
              label={t("shortcuts.studio")}
              hint={t("shortcuts.studioHint")}
            />
          </div>
        </div>

        {!data ? (
          <NotRead query={home} namespace="stamps" loading={<StoreSkeleton />} />
        ) : empty ? (
          <EmptyState emoji="🧸" title={t("store.empty")} body={t("store.emptyBody")} />
        ) : (
          <>
            {data.tags.length > 0 && (
              <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
                {data.tags.slice(0, 16).map((tag) => (
                  <TagPill key={tag.tag} tag={tag.tag} count={tag.packCount} />
                ))}
              </div>
            )}
            <Shelf title={t("store.featured")} section="featured" packs={data.featured} />
            <Ranking packs={data.popular} />
            <Shelf title={t("store.new")} section="new" packs={data.newest} />
            <Row
              card
              link={{ to: "/stamps/browse", search: { section: "official" } }}
              className="bg-brand-soft"
              leading={
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-brand text-on-brand">
                  <BadgeCheck className="size-6" />
                </span>
              }
              title={t("store.official")}
              note={t("store.officialHint")}
            />
          </>
        )}
      </div>
    </Page>
  );
}

function Shortcut({
  to,
  icon: Icon,
  tint,
  label,
  hint,
}: {
  to: "/stamps/library" | "/stamps/studio";
  icon: ComponentType<{ className?: string }>;
  tint: string;
  label: string;
  hint: string;
}) {
  return (
    // Drawn by hand: one of two tiles side by side, whose name gets smaller to fit (a `Row` would cut it).
    <Link
      to={to}
      className="pressable sticker flex items-center gap-2 rounded-card bg-surface p-2.5"
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-2xl border-2 border-ink text-[#17122b]",
          tint,
        )}
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <FitText as="span" smallest={12} className="font-black leading-tight">
          {label}
        </FitText>
        <span className="block text-xs text-ink-soft">{hint}</span>
      </span>
    </Link>
  );
}

function MoreLink({ section }: { section: Section }) {
  const { t } = useTranslation("stamps");
  return (
    <Link
      to="/stamps/browse"
      search={{ section }}
      className="inline-flex items-center text-sm font-bold text-brand"
    >
      {t("store.more")}
      <ChevronRight className="size-4" />
    </Link>
  );
}

/** A row of pack cards: swiped sideways on phones, a grid on wide screens. */
function Shelf({
  title,
  section,
  packs,
}: {
  title: string;
  section: Section;
  packs: stamp.PackSummary[];
}) {
  if (packs.length === 0) return null;
  return (
    <section aria-label={title}>
      <Heading className="px-1 pb-2" action={<MoreLink section={section} />}>
        {title}
      </Heading>
      <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pt-1 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 lg:grid-cols-6">
        {packs.map((pack) => (
          <PackCard key={pack.id} pack={pack} className="w-36 shrink-0 snap-start md:w-auto" />
        ))}
      </div>
    </section>
  );
}

/** The popular shelf as a ranking: first place first. */
function Ranking({ packs }: { packs: stamp.PackSummary[] }) {
  const { t } = useTranslation("stamps");
  if (packs.length === 0) return null;
  return (
    <section aria-label={t("store.popular")}>
      <Heading className="px-1 pb-2" action={<MoreLink section="popular" />}>
        {t("store.popular")}
      </Heading>
      <div className="sticker grid grid-cols-1 rounded-card bg-surface p-2 md:grid-cols-2 lg:grid-cols-3">
        {packs.slice(0, 9).map((pack, index) => (
          <PackRow key={pack.id} pack={pack} rank={index + 1} />
        ))}
      </div>
    </section>
  );
}

function StoreSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      {[0, 1].map((row) => (
        <div key={row}>
          <Skeleton className="mb-3 h-6 w-32" />
          <div className="flex gap-3 overflow-hidden md:grid md:grid-cols-4 lg:grid-cols-6">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <Skeleton key={index} className="aspect-[4/5] w-36 shrink-0 md:w-auto" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
