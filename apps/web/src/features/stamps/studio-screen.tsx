import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { stamp } from "@tokuly/api";
import { PACK_FILTERS, type PackFilter, type PackListing, stampKeys } from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { BadgeCheck, ChevronRight, ShieldCheck } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Coins } from "#/components/ui/coins";
import { LoadMore } from "#/components/ui/load-more";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { StudioPage } from "#/features/creator-studio/studio-page";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { formatCount, studioClient } from "./api";
import { PackFormDialog } from "./pack-form";
import { PackCover, StatusChip } from "./parts";

const FILTERS = Object.keys(PACK_FILTERS) as PackFilter[];

type Scope = "mine" | "official";

/** The creator studio's front page: how the creator is doing, and their packs in every status. */
export function StudioScreen() {
  const { t } = useTranslation("stamps");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const admin = useMe()?.roles.includes("admin") ?? false;
  const [scope, setScope] = useState<Scope>("mine");
  const [filter, setFilter] = useState<PackFilter>("all");
  const [creating, setCreating] = useState(false);
  const official = admin && scope === "official";

  const profile = useQuery({
    queryKey: stampKeys.creatorProfile,
    queryFn: async () => (await studioClient().getCreatorProfile({})).profile,
  });
  const packs = useInfiniteQuery({
    queryKey: [...stampKeys.myPacks(official), filter],
    queryFn: ({ pageParam }) =>
      studioClient().listMyPacks({
        status: PACK_FILTERS[filter],
        official,
        page: { limit: 30, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const items = packs.data?.pages.flatMap((page) => page.packs) ?? [];

  const create = async (listing: PackListing) => {
    const { pack } = await studioClient().createPack({ ...listing, official });
    await queryClient.invalidateQueries({ queryKey: stampKeys.all });
    say(STAMPS_ANSWERS, "toast.packCreated");
    if (pack?.summary)
      await navigate({
        to: "/stamps/studio/$packId",
        params: { packId: pack.summary.shortId || pack.summary.id },
      });
  };

  const newPack = <NewButton onClick={() => setCreating(true)}>{t("studio.newPack")}</NewButton>;

  return (
    <StudioPage actions={newPack}>
      <div className="flex flex-col gap-5">
        {profile.isLoadingError ? (
          <NotRead compact query={profile} namespace="stamps" />
        ) : (
          <CreatorCard profile={profile.data} loading={profile.isPending} />
        )}

        <section aria-label={t("studio.packs")} className="flex flex-col gap-3">
          <h2 className="text-lg font-black">
            {official ? t("studio.officialPacks") : t("studio.packs")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {admin && (
              <ChoiceChips<Scope>
                label={t("common:choose.show")}
                value={scope}
                onChange={setScope}
                options={[
                  { value: "mine", label: t("studio.scope.mine") },
                  { value: "official", label: t("studio.scope.official") },
                ]}
              />
            )}
            <ChoiceChips<PackFilter>
              label={t("common:choose.show")}
              rail
              value={filter}
              onChange={setFilter}
              options={FILTERS.map((value) => ({ value, label: t(`studio.filters.${value}`) }))}
            />
          </div>

          {notRead(packs) ? (
            <NotRead
              query={packs}
              namespace="stamps"
              loading={
                <div className="grid gap-3 md:grid-cols-2">
                  {[0, 1, 2, 3].map((index) => (
                    <Skeleton key={index} className="h-24" />
                  ))}
                </div>
              }
            />
          ) : items.length === 0 ? (
            filter === "all" ? (
              <EmptyState
                emoji="🎨"
                title={t("studio.empty")}
                body={t("studio.emptyBody")}
                action={newPack}
              />
            ) : (
              <EmptyState emoji="🫙" title={t("studio.emptyFilter")} />
            )
          ) : (
            <>
              <ul className="grid gap-3 md:grid-cols-2">
                {items.map((pack) => (
                  <li key={pack.id}>
                    <MyPackCard pack={pack} />
                  </li>
                ))}
              </ul>
              <LoadMore query={packs} />
            </>
          )}
        </section>
      </div>

      <PackFormDialog
        open={creating}
        onOpenChange={setCreating}
        title={official ? t("studio.newOfficialPack") : t("studio.newPack")}
        submitLabel={t("studio.create")}
        limits={profile.data}
        official={official}
        onSubmit={create}
      />
    </StudioPage>
  );
}

function CreatorCard({
  profile,
  loading,
}: {
  profile: stamp.CreatorProfile | undefined;
  loading: boolean;
}) {
  const { t } = useTranslation("stamps");
  if (loading || !profile) {
    // The card of someone who has made nothing yet, so what is under it stays where it is.
    return (
      <section
        aria-label={t("studio.profile")}
        aria-busy
        className="sticker flex flex-col gap-4 rounded-card bg-surface p-4"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 shrink-0" />
          <div className="min-w-0 flex-1">
            <Skeleton className="w-fit font-black">{t("studio.reviewed")}</Skeleton>
            <Skeleton className="mt-px text-sm leading-snug">{t("studio.reviewedHint")}</Skeleton>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: t("studio.figures.packs"), hint: "\u00a0" },
            { label: t("stats.installs") },
            { label: t("stats.sends") },
            { label: t("stats.sales") },
            { label: t("stats.earnings"), hint: "\u00a0" },
          ].map((figure) => (
            <Figure
              key={figure.label}
              label={figure.label}
              value={<Skeleton className="w-12 rounded-lg">0</Skeleton>}
              hint={figure.hint}
            />
          ))}
        </dl>
      </section>
    );
  }
  return (
    <section
      aria-label={t("studio.profile")}
      className="sticker flex flex-col gap-4 rounded-card bg-surface p-4"
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink text-[#17122b] ${profile.trusted ? "bg-lime" : "bg-sun"}`}
        >
          {profile.trusted ? <BadgeCheck className="size-6" /> : <ShieldCheck className="size-6" />}
        </span>
        <div className="min-w-0">
          <p className="font-black">
            {profile.trusted ? t("studio.trusted") : t("studio.reviewed")}
          </p>
          <p className="text-sm leading-snug text-ink-soft">
            {profile.trusted ? t("studio.trustedHint") : t("studio.reviewedHint")}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        <Figure
          label={t("studio.figures.packs")}
          value={`${profile.packCount} / ${profile.maxPacks}`}
          hint={t("studio.figures.published", { count: profile.publishedPackCount })}
        />
        <Figure label={t("stats.installs")} value={formatCount(profile.installCount)} />
        <Figure label={t("stats.sends")} value={formatCount(profile.sendCount)} />
        <Figure label={t("stats.sales")} value={formatCount(profile.saleCount)} />
        <Figure
          label={t("stats.earnings")}
          value={<Coins amount={profile.earnings} />}
          hint={t("studio.figures.fee", { fee: profile.feePercent })}
        />
      </dl>
      {profile.earnings > 0n && (
        <Link
          to="/wallet/earnings"
          className="inline-flex items-center self-start text-sm font-bold text-brand"
        >
          {t("studio.toEarnings")}
          <ChevronRight className="size-4" />
        </Link>
      )}
    </section>
  );
}

function Figure({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 px-3 py-2.5">
      <dt className="text-xs font-bold text-ink-soft">{label}</dt>
      <dd className="text-xl font-black">{value}</dd>
      {hint && <dd className="text-[11px] font-bold text-ink-faint">{hint}</dd>}
    </div>
  );
}

function MyPackCard({ pack }: { pack: stamp.PackSummary }) {
  const { t } = useTranslation("stamps");
  return (
    <Link
      to="/stamps/studio/$packId"
      params={{ packId: pack.shortId || pack.id }}
      className="pressable sticker flex items-center gap-3 rounded-card bg-surface p-3"
      data-testid="studio-pack"
    >
      <PackCover pack={pack} className="size-16 shrink-0 rounded-xl" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">{pack.name}</span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5">
          <StatusChip status={pack.status} />
          <span className="text-xs font-bold text-ink-soft">
            {t("stampCount", { count: pack.stampCount })}
          </span>
          {pack.price > 0 && <Coins amount={pack.price} size="sm" />}
        </span>
        {pack.status === stamp.PackStatus.PUBLISHED && (
          <span className="mt-1 block text-xs text-ink-faint">
            {t("studio.packNumbers", {
              installs: formatCount(pack.installCount),
              sends: formatCount(pack.sendCount),
            })}
          </span>
        )}
      </span>
      <ChevronRight className="size-5 shrink-0 text-ink-faint" />
    </Link>
  );
}
