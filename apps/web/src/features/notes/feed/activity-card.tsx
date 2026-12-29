import { common, feed, toMillis } from "@tokuly/api";
import { kindEmoji } from "@tokuly/core/feed";
import { ageOrDay } from "@tokuly/core/format";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { UserByline, UserLink, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import type { Subject } from "#/features/engagement";
import {
  ContentActions,
  ReactionBar,
  SaveAction,
  ShareAction,
  useEngagement,
  useOpenPath,
} from "#/features/engagement";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useIsDeleted, useNote } from "../api";
import { NoteCard } from "../note-card";
import { useClock } from "../time";

/** Extra data a producing domain attached to an activity; `{}` when there is none or it does not parse. */
export function activityData(activity: feed.Activity): Record<string, unknown> {
  if (!activity.dataJson) return {};
  try {
    const parsed: unknown = JSON.parse(activity.dataJson);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Who did it, what kind of thing it was, and when: the line above every feed card. */
function CardHeader({ activity, trailing }: { activity: feed.Activity; trailing?: ReactNode }) {
  // The age is drawn again as time passes.
  const { i18n } = useTranslation();
  useClock();
  const actor = activity.actor;
  return (
    <div className="flex items-center gap-2.5">
      <UserByline
        user={actor}
        showHandle={false}
        className="flex-1 items-center"
        meta={
          <span className="shrink-0 text-xs text-ink-faint">
            {ageOrDay(i18n, toMillis(activity.occurredAt))}
          </span>
        }
      >
        <p className="truncate text-xs font-bold text-ink-faint">
          <span aria-hidden>{kindEmoji(activity.kind)}</span> {activity.kindLabel}
        </p>
      </UserByline>
      {trailing}
    </div>
  );
}

/** "+3" for the rest of a burst the card stands for. */
function BurstCount({ card }: { card: feed.ActivityCard }) {
  const { t } = useTranslation("notes");
  if (card.count <= 1) return null;
  return (
    <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-black text-brand">
      {t("feed.more", { count: card.count - 1 })}
    </span>
  );
}

/**
 * One card of the home feed or the friends' feed. Notes are drawn as notes;
 * stories and videos as a picture card; everything else as a compact row
 * that says what happened and leads to it.
 */
export function ActivityCardView({ card }: { card: feed.ActivityCard }) {
  const activity = card.activity;
  if (!activity) return null;
  switch (card.type) {
    case feed.ActivityCardType.NOTE:
      return <FeedNote card={card} activity={activity} />;
    case feed.ActivityCardType.STORY:
    case feed.ActivityCardType.VIDEO:
    case feed.ActivityCardType.SHORT:
    case feed.ActivityCardType.LIVE:
    case feed.ActivityCardType.CLIP:
    case feed.ActivityCardType.PLAYLIST:
      return <PictureCard card={card} activity={activity} />;
    default:
      return <CompactCard card={card} activity={activity} />;
  }
}

/** A friend's note in the feed: the note itself, loaded with the other notes of the page in one request. */
function FeedNote({ card, activity }: { card: feed.ActivityCard; activity: feed.Activity }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("notes");
  const noteId = activity.subject?.type === common.SubjectType.NOTE ? activity.subject.id : "";
  const note = useNote(noteId);
  const deleted = useIsDeleted(noteId);
  if (!noteId) return <CompactCard card={card} activity={activity} />;
  if (notRead(note))
    return (
      <NotRead
        query={note}
        compact
        loading={
          <Held>
            <Skeleton className="h-32 rounded-[1.25rem]" />
          </Held>
        }
      />
    );
  // A note that is gone (or no longer for the viewer's eyes) simply leaves the feed.
  if (!note.data || deleted) return null;
  return (
    <div>
      <NoteCard note={note.data} />
      {card.count > 1 && activity.actor && (
        <UserLink
          user={activity.actor}
          className="mt-1 ml-4 inline-block text-xs font-black text-brand hover:underline"
        >
          {t("feed.moreNotes", { name: nameOf({ user: activity.actor }), count: card.count - 1 })}
        </UserLink>
      )}
    </div>
  );
}

/** A story, a video, a short, a live, a clip or a playlist: the picture first, then what it is. */
function PictureCard({ card, activity }: { card: feed.ActivityCard; activity: feed.Activity }) {
  const open = useOpenPath();
  const data = activityData(activity);
  const title = typeof data.title === "string" && data.title ? data.title : activity.summary;
  const isStory = card.type === feed.ActivityCardType.STORY;
  const thumbnails = card.more.filter((item) => item.imageUrl).slice(0, 4);

  return (
    <article
      className="rounded-[1.25rem] border-2 border-line bg-surface p-3.5"
      data-testid="feed-card"
      data-card-type={feed.ActivityCardType[card.type]}
    >
      <CardHeader activity={activity} trailing={<BurstCount card={card} />} />
      <button
        type="button"
        disabled={!activity.path}
        onClick={() => open(activity.path)}
        className={cn(
          "mt-3 block w-full overflow-hidden rounded-2xl border-2 border-ink text-left",
          activity.path && "pressable shadow-pop-sm",
        )}
      >
        {activity.imageUrl ? (
          <span
            className={cn(
              "relative block bg-surface-3",
              isStory ? "aspect-[4/5] max-h-96 w-full" : "aspect-video",
            )}
          >
            <img
              src={activity.imageUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-2.5 text-[15px] font-black leading-snug text-white">
              <span className="line-clamp-2">{title}</span>
            </span>
          </span>
        ) : (
          <span className="flex items-center gap-3 bg-surface-2 px-3 py-4">
            <span aria-hidden className="text-3xl">
              {kindEmoji(activity.kind)}
            </span>
            <span className="line-clamp-2 min-w-0 flex-1 font-black leading-snug">{title}</span>
            {activity.path && <ChevronRight className="size-5 shrink-0 text-ink-faint" />}
          </span>
        )}
      </button>
      {thumbnails.length > 0 && (
        <div className="mt-2 flex gap-1.5">
          {thumbnails.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => open(item.path)}
              className="size-14 overflow-hidden rounded-xl border-2 border-ink bg-surface-3"
            >
              <img
                src={item.imageUrl}
                alt={item.summary}
                loading="lazy"
                className="size-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
      {!isStory && activity.subject && (
        <SubjectActions
          subject={{ type: activity.subject.type, id: activity.subject.id }}
          title={title}
        />
      )}
    </article>
  );
}

/**
 * Like, react, save and share right from the feed, for content that takes
 * it (a video, a short, a clip…). Nothing is drawn for content that does
 * not, or whose domain is not there yet.
 */
function SubjectActions({ subject, title }: { subject: Subject; title: string }) {
  // Unread is quiet: the buttons under a card; the card itself opens the thing they are for.
  const engagement = useEngagement(subject);
  const { data } = engagement;
  if (!data) return engagement.isPending ? <div className="mt-2 h-11" /> : null;
  return (
    <ContentActions className="mt-2">
      {data.interactionsEnabled ? (
        <ReactionBar subject={subject} className="min-w-0 flex-1" />
      ) : (
        <span className="flex-1" />
      )}
      <ShareAction subject={subject} title={title} />
      <SaveAction subject={subject} />
    </ContentActions>
  );
}

/** Everything without a layout of its own: one line saying what happened, the people involved, a way in. */
function CompactCard({ card, activity }: { card: feed.ActivityCard; activity: feed.Activity }) {
  const open = useOpenPath();
  return (
    <article
      className="rounded-[1.25rem] border-2 border-line bg-surface p-3.5"
      data-testid="feed-card"
      data-card-type={feed.ActivityCardType[card.type]}
    >
      <CardHeader activity={activity} trailing={<BurstCount card={card} />} />
      <button
        type="button"
        disabled={!activity.path}
        onClick={() => open(activity.path)}
        className={cn(
          "mt-2.5 flex w-full items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5 text-left",
          activity.path && "hover:bg-surface-3",
        )}
      >
        {activity.imageUrl ? (
          <img
            src={activity.imageUrl}
            alt=""
            loading="lazy"
            className="size-12 shrink-0 rounded-xl border-2 border-ink object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-ink bg-surface text-2xl"
          >
            {kindEmoji(activity.kind)}
          </span>
        )}
        <span className="line-clamp-2 min-w-0 flex-1 text-[15px] font-bold leading-snug">
          {activity.summary}
        </span>
        {activity.withUsers.length > 0 && (
          <span className="flex shrink-0 -space-x-2">
            {activity.withUsers.slice(0, 3).map((user) => (
              <Avatar
                key={user.id}
                user={user}
                size="xs"
                className="rounded-[0.5rem] ring-2 ring-surface-2"
              />
            ))}
          </span>
        )}
        {activity.path && <ChevronRight className="size-5 shrink-0 text-ink-faint" />}
      </button>
    </article>
  );
}
