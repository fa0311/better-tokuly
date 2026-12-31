import { engagement, errorReason, toMillis } from "@tokuly/api";
import {
  chipsInPlace,
  compactCount,
  type EmojiCount,
  type Engagement,
  emojiReaction,
  isCustomEmoji,
  type ReactionPicture,
  reactionLabel,
  type Subject,
  sameReaction,
  subjectKey,
  toPicture,
} from "@tokuly/core/engagement";
import { SmilePlus, UsersRound } from "lucide-react";
import { type ReactNode, useState } from "react";
import { UserRow } from "#/components/identity";
import { FilterChip } from "#/components/ui/choice-chips";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { type SheetPlace, useVisitSheet, useVisitState } from "#/lib/visit";
import { useEngagement, useReact, useReactors, useUnreact } from "./api";
import { useBurst } from "./burst";
import { ActionButton, LikeAction } from "./content-actions";
import { EmojiPicker } from "./emoji-picker";
import { useSubjectLive } from "./live";
import { useReactionPops } from "./pops";
import { ReactionEmoji } from "./reaction-emoji";

/** Chips beyond this many are folded into the "who reacted" button. */
const VISIBLE_CHIPS = 8;

/** What flies out of a control for an emoji: the emoji itself, sparkles for a custom one (a picture is no glyph). */
const burstGlyph = (emoji: string) => (isCustomEmoji(emoji) ? "✨" : emoji);

export interface ReactionBarProps {
  subject: Subject;
  /**
   * Show the like button. Content with likes of its own (notes) turns it
   * off and keeps the emoji reactions.
   */
  like?: boolean;
  /** The other controls of the content (saving, the more menu): before the emoji, which would push them along. */
  children?: ReactNode;
  className?: string;
}

/**
 * Reactions of any subject: a like with its count, a picker to add an emoji, and behind the controls, so that one
 * that comes moves none of them, the emoji people reacted
 * with — Unicode and custom, drawn with their pictures (tap one to join in,
 * tap yours to take it back) — and the list of who
 * reacted. Counts move live while it is on screen, and what others add pops
 * up over it. Renders nothing for a subject the viewer cannot see.
 */
export function ReactionBar({ subject, like = true, children, className }: ReactionBarProps) {
  const { data } = useEngagement(subject);
  useSubjectLive(subject);
  if (data === null) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {like && <LikeAction subject={subject} />}
      {data?.rules.emoji !== false && <AddReactionButton subject={subject} />}
      {children}
      <ReactionChips subject={subject} className="contents" />
    </div>
  );
}

/** The chips of a subject as they are drawn: they keep their places for as long as they are on screen (`chipsInPlace`). */
function useChipsInPlace(subject: Subject, data: Engagement | null | undefined): EmojiCount[] {
  const of = subjectKey(subject);
  const [last, setLast] = useState<{ of: string; chips: EmojiCount[] }>({ of, chips: [] });
  const before = last.of === of ? last.chips : [];
  const chips = data ? chipsInPlace(data, before) : before;
  if (last.of !== of || chips.some((entry, at) => entry.emoji !== before[at]?.emoji))
    setLast({ of, chips });
  return chips;
}

/**
 * The emoji people reacted with, most used first, each with its count, in their places from then on. A tap
 * reacts with that emoji (or takes the viewer's own back): on a subject that
 * takes one reaction per person it replaces theirs, on one that takes
 * several it joins them. An emoji that was taken down shows its shortcode
 * and can only be taken back. Renders nothing before somebody reacted, so it
 * can sit in a card without taking a row.
 */
export function ReactionChips({ subject, className }: { subject: Subject; className?: string }) {
  const { t } = useTranslation("engagement");
  // Unread is quiet: the chips stand under what the page is about, which is whole without them.
  const { data } = useEngagement(subject);
  const react = useReact(subject);
  const unreact = useUnreact(subject);
  const who = useVisitSheet<true>(`reactors ${subject.type} ${subject.id}`);
  const chips = useChipsInPlace(subject, data);
  if (!data || chips.length === 0) return null;

  const mine = (emoji: string) =>
    data.viewerReactions.some((reaction) => sameReaction(reaction, emojiReaction(emoji)));
  const shown = chips.slice(0, VISIBLE_CHIPS);
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {shown.map((entry) => {
        const held = mine(entry.emoji);
        const gone = entry.custom?.available === false;
        return (
          <ReactionChip
            key={entry.emoji}
            emoji={entry.emoji}
            custom={entry.custom}
            count={entry.count}
            mine={held}
            disabled={!data.interactionsEnabled || (gone && !held)}
            onToggle={() =>
              void (held ? unreact(emojiReaction(entry.emoji)) : react(emojiReaction(entry.emoji)))
            }
          />
        );
      })}
      <button
        type="button"
        aria-label={t("reactions.who")}
        onClick={() => who.show(true)}
        className="inline-flex h-8 items-center gap-1 rounded-full px-2 text-xs font-black text-ink-faint hover:bg-surface-2 hover:text-ink"
      >
        <UsersRound className="size-4" />
        {data.emojiTotal > shown.reduce((sum, entry) => sum + entry.count, 0) && (
          <span className="tabular-nums">{data.emojiTotal}</span>
        )}
      </button>
      {who.shown && (
        <ReactorsDialog subject={subject} place={who.place} onClose={() => who.show(undefined)} />
      )}
    </div>
  );
}

function ReactionChip({
  emoji,
  custom,
  count,
  mine,
  disabled,
  onToggle,
}: {
  emoji: string;
  custom?: ReactionPicture;
  count: number;
  mine: boolean;
  disabled: boolean;
  onToggle(): void;
}) {
  const { t, i18n } = useTranslation("engagement");
  const { fire, burst } = useBurst([burstGlyph(emoji)]);
  return (
    <button
      type="button"
      aria-pressed={mine}
      aria-label={t("reactions.chip", { emoji: reactionLabel(emoji, custom), count })}
      data-emoji={emoji}
      disabled={disabled}
      onClick={() => {
        if (!mine) fire();
        onToggle();
      }}
      className={cn(
        "relative inline-flex h-8 animate-pop-in items-center gap-1 rounded-full border-2 px-2.5 text-sm font-black transition-colors disabled:opacity-60",
        mine
          ? "border-brand bg-brand-soft text-ink"
          : "border-line bg-surface text-ink-soft hover:border-ink-faint",
      )}
    >
      <span aria-hidden className="inline-flex items-center text-base leading-none">
        <ReactionEmoji emoji={emoji} custom={custom} />
      </span>
      <span className="tabular-nums">{compactCount(count, i18n.language)}</span>
      {burst}
    </button>
  );
}

/**
 * The "add a reaction" button: opens the emoji picker — the person's deck,
 * recently used, custom and Unicode emoji (custom ones only where the
 * subject takes them) — and reacts with the pick. What others add pops up
 * out of it while it is on screen.
 */
export function AddReactionButton({
  subject,
  className,
}: {
  subject: Subject;
  className?: string;
}) {
  const { t } = useTranslation("engagement");
  const { data } = useEngagement(subject);
  const react = useReact(subject);
  const { fire, burst } = useBurst(["✨", "🎉", "💫"]);
  const pops = useReactionPops(subject.type, data?.subjectId);
  const disabled = !data?.interactionsEnabled;
  // A subject full of different emoji takes only the ones it carries (the server lists them all then).
  const full = Boolean(data && data.distinctEmoji >= data.rules.maxDistinctEmoji);
  const present = data?.emojiCounts
    .filter((entry) => entry.custom?.available !== false)
    .map((entry) => entry.emoji);
  return (
    <EmojiPicker
      custom={data?.rules.customEmoji ?? true}
      hideSensitive={!data?.rules.sensitiveEmoji}
      only={full ? present : undefined}
      onPick={(emoji) => {
        fire([burstGlyph(emoji), "✨"]);
        void react(emojiReaction(emoji));
      }}
      trigger={
        <ActionButton
          icon={SmilePlus}
          label={t("reactions.add")}
          disabled={disabled}
          className={className}
          extra={
            <>
              {burst}
              {pops}
            </>
          }
        />
      }
    />
  );
}

/** Who reacted, most recent first, with a filter per emoji. Who liked is only listed for the subject's owner. */
export function ReactorsDialog({
  subject,
  place,
  onClose,
}: {
  subject: Subject;
  place?: SheetPlace;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation("engagement");
  // Unread is quiet: the list under the filters says it.
  const { data } = useEngagement(subject);
  const [emoji, setEmoji] = useVisitState(`reactors ${subject.type} ${subject.id} emoji`, "");
  const query = useReactors(subject, emoji, true);
  const reactors = query.data?.pages.flatMap((page) => page.reactors) ?? [];
  const isPrivate = errorReason(query.error) === "REACTION_LIST_PRIVATE";

  return (
    <Dialog
      open
      place={place}
      onOpenChange={(open) => !open && onClose()}
      title={t("reactions.whoTitle")}
    >
      {data && data.emojiCounts.length > 1 && (
        <div className="scrollbar-none -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
          <FilterChip active={emoji === ""} onClick={() => setEmoji("")}>
            {t("reactions.all")}
          </FilterChip>
          {data.emojiCounts.map((entry) => (
            <FilterChip
              key={entry.emoji}
              active={emoji === entry.emoji}
              onClick={() => setEmoji(entry.emoji)}
            >
              <span className="inline-flex items-center gap-1">
                <ReactionEmoji emoji={entry.emoji} custom={entry.custom} size={18} />
                {entry.count}
              </span>
            </FilterChip>
          ))}
        </div>
      )}
      {isPrivate ? (
        <EmptyState emoji="🙈" title={t("reactions.listPrivate")} />
      ) : notRead(query) ? (
        <NotRead
          query={query}
          loading={
            <div className="flex flex-col gap-2">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          }
        />
      ) : reactors.length === 0 ? (
        <EmptyState emoji="🫧" title={t("reactions.nobody")} />
      ) : (
        <ul className="flex flex-col">
          {reactors.map(
            (reactor) =>
              reactor.user && (
                <li key={`${reactor.user.id}:${reactor.reaction?.emoji ?? ""}`}>
                  <UserRow
                    user={reactor.user}
                    detail={compactAge(i18n, toMillis(reactor.reactedAt))}
                    className="px-2 py-2"
                  >
                    <span
                      className="text-2xl leading-none"
                      role="img"
                      aria-label={
                        reactor.reaction?.kind === engagement.ReactionKind.EMOJI
                          ? reactionLabel(
                              reactor.reaction.emoji,
                              toPicture(reactor.reaction.custom),
                            )
                          : t("reactions.like")
                      }
                    >
                      {reactor.reaction?.kind === engagement.ReactionKind.EMOJI ? (
                        <ReactionEmoji
                          emoji={reactor.reaction.emoji}
                          custom={toPicture(reactor.reaction.custom)}
                          size={28}
                        />
                      ) : (
                        "💜"
                      )}
                    </span>
                  </UserRow>
                </li>
              ),
          )}
          <LoadMore query={query} />
        </ul>
      )}
    </Dialog>
  );
}
