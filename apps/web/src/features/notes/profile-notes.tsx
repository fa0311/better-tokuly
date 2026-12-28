import { notes, toMillis } from "@tokuly/api";
import { groupByDay } from "@tokuly/core/format";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { ActivityRow } from "./feed/activity-card";
import { useUserActivity } from "./feed/api";
import { dayLabel } from "./feed/days";
import { useNotesFrom } from "./shell";
import { Timeline } from "./timeline";

export type ProfileNotesTab = "notes" | "replies" | "media" | "likes" | "activity";

const FILTERS: Record<Exclude<ProfileNotesTab, "activity">, notes.UserTimelineFilter> = {
  notes: notes.UserTimelineFilter.NOTES,
  replies: notes.UserTimelineFilter.WITH_REPLIES,
  media: notes.UserTimelineFilter.MEDIA,
  likes: notes.UserTimelineFilter.LIKES,
};

/** What one's own tab invites to while it is empty. */
const OWN = {
  notes: "ownNotes",
  replies: "ownReplies",
  media: "ownMedia",
  likes: "ownLikes",
} as const;

export interface ProfileNotesProps {
  userId: string;
  /** The profile is the viewer's own: empty states invite them to post, and `N` writes one. */
  isSelf: boolean;
  /** Which of the person's notes: theirs, with replies, with media, liked, or their activity log. */
  tab: ProfileNotesTab;
}

/**
 * One notes tab of a profile: the pinned note and the person's notes,
 * replies, media, likes or their activity log, as far as the viewer may see
 * them.
 */
export function ProfileNotes({ userId, isSelf, tab }: ProfileNotesProps) {
  const { t } = useTranslation("notes");
  return (
    <section aria-label={t("profile.title")}>
      {tab === "activity" ? (
        <ProfileActivity userId={userId} />
      ) : (
        <Timeline
          key={tab}
          source={{ kind: "user", userId, filter: FILTERS[tab] }}
          empty={
            isSelf ? (
              <Nothing of={OWN[tab]} />
            ) : (
              <EmptyState
                emoji={tab === "likes" ? "💗" : tab === "media" ? "🖼️" : "📝"}
                title={t(`profile.empty.${tab}.other`)}
              />
            )
          }
        />
      )}
      {isSelf && <OwnNotes />}
    </section>
  );
}

/** On one's own profile a note can be written with the key, as on the notes pages. */
function OwnNotes() {
  useNotesFrom();
  return null;
}

/** What the person has been doing, by day, as far as the viewer may see it. */
function ProfileActivity({ userId }: { userId: string }) {
  const { t, i18n } = useTranslation("notes");
  const query = useUserActivity(userId);
  const activities = query.data?.pages.flatMap((page) => page.activities) ?? [];

  if (notRead(query))
    return (
      <NotRead
        query={query}
        loading={
          <div className="flex flex-col gap-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        }
      />
    );
  if (activities.length === 0) return <EmptyState emoji="🐾" title={t("profile.empty.activity")} />;
  return (
    <div className="flex flex-col gap-4">
      {groupByDay(activities, (activity) => new Date(toMillis(activity.occurredAt))).map((day) => (
        <section key={day.day}>
          <h3 className="mb-1.5 px-1 text-sm font-black text-ink-soft">
            {dayLabel(day.date, i18n.language, t)}
          </h3>
          <div className="flex flex-col gap-1.5">
            {day.items.map((activity) => (
              <ActivityRow key={activity.id} activity={activity} />
            ))}
          </div>
        </section>
      ))}
      <LoadMore query={query} />
    </div>
  );
}
