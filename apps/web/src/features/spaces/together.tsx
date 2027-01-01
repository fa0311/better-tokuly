import { Link } from "@tanstack/react-router";
import {
  insideWords,
  isTogetherKind,
  TOGETHER_KINDS,
  type TogetherEntry,
  type TogetherKindId,
  togetherChips,
  togetherEntries,
} from "@tokuly/core/spaces";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { LogIn } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { buttonLook } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { IconTile } from "#/components/ui/icon-tile";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useTogether } from "./api";
import { Faces } from "./parts";

/**
 * Everything that is open now with somebody the person knows inside, whatever kind of place it is:
 * rooms, hangouts, study rooms, watch parties and group calls, one card each; the chips leave one kind.
 */
export function TogetherList({
  kind,
  onKind,
}: {
  kind: TogetherKindId | undefined;
  onKind(kind: TogetherKindId | undefined): void;
}) {
  const { t } = useTranslation("spaces");
  const together = useTogether();
  const entries = togetherEntries(together.data ?? []);
  const chips = togetherChips(entries);
  const shown = kind ? entries.filter((entry) => entry.kind === kind) : entries;
  return (
    <section className="flex flex-col gap-3" data-testid="together">
      <Heading>{t("together.title")}</Heading>
      {notRead(together) ? (
        <NotRead
          query={together}
          namespace="spaces"
          compact
          loading={
            <Held>
              <Skeleton className="h-36" />
            </Held>
          }
        />
      ) : (
        <>
          <ChoiceChips
            label={t("together.filter")}
            className="-mx-4 px-4"
            value={kind ?? "all"}
            onChange={(next) => onKind(isTogetherKind(next) ? next : undefined)}
            options={[
              { value: "all", label: t("together.all") },
              ...TOGETHER_KINDS.map(({ id, emoji }) => ({
                value: id,
                label: `${emoji} ${t(`together.kinds.${id}`)}`,
                badge: chips.find((chip) => chip.id === id)?.count,
              })),
            ]}
          />
          {shown.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((entry) => (
                <TogetherCard key={entry.place.id} entry={entry} />
              ))}
            </div>
          ) : (
            <p className="grid h-36 place-items-center rounded-card border-2 border-dashed border-line px-4 text-center text-sm font-bold text-ink-faint">
              {t("together.nobody")}
            </p>
          )}
        </>
      )}
    </section>
  );
}

/** The address of a group's voice room leads on to the group's page. */
const leadsOnTo = ({ kind, place }: TogetherEntry) =>
  kind === "hangout" ? [`/chat/${place.id}`] : [];

/** One place, the same card for every kind: what it is, who is in it, one button to join. */
export function TogetherCard({ entry }: { entry: TogetherEntry }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const { place, kind, emoji, people } = entry;
  const inside = insideWords(entry);
  const title = place.title || t(`together.kinds.${kind}`);
  return (
    <article
      className="sticker relative flex h-36 flex-col justify-between rounded-card bg-surface p-4"
      data-testid={`together-${kind}`}
    >
      <div className="flex items-center gap-3">
        <IconTile look="plain" tint="bg-lime" size="xl" aria-hidden>
          {emoji}
        </IconTile>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-ink-soft">{t(`together.kinds.${kind}`)}</p>
          <Heading oneLine>
            {/* The whole card is the link; the button stays above it. */}
            <Link to={place.path} className="after:absolute after:inset-0 after:rounded-card">
              <EmojiText text={title} />
            </Link>
          </Heading>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Faces users={people.slice(0, 3)} size="xs" />
        <p className="min-w-0 flex-1 truncate text-xs font-bold text-ink-soft">
          {t(inside.key, { name: nameOf({ user: people[0] }), count: inside.count })}
        </p>
        <Link
          to={place.path}
          onClick={() => !place.joined && askToJoin(place.id, place.path, ...leadsOnTo(entry))}
          aria-label={t(place.joined ? "together.openLabel" : "together.joinLabel", { title })}
          className={cn(
            buttonLook({ size: "sm", variant: place.joined ? "secondary" : "primary" }),
            "relative z-10 shrink-0",
          )}
          data-testid="together-join"
        >
          <LogIn className="size-4" />
          {t(place.joined ? "together.open" : "together.join")}
        </Link>
      </div>
    </article>
  );
}
