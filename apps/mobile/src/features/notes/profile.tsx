import { notes } from "@tokuly/api";
import type { EmptyId } from "@tokuly/core/actions/empty";
import { type ComponentType, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { ProfileRows, useProfileEnd } from "#/components/profile";
import { Nothing } from "#/features/create/nothing";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useUserActivity } from "./activity/data";
import { ActivityDayLabel, ActivityRow, activityRows } from "./activity/row";
import { useDeletedNotes, useTimeline } from "./data";
import { AddToListSheet, ProfileLists } from "./lists/profile-lists";
import { rowKey, TimelineRowView, timelineRows } from "./timeline";

type ProfileNotesTab = "notes" | "replies" | "media" | "likes";

const FILTERS: Record<ProfileNotesTab, notes.UserTimelineFilter> = {
  notes: notes.UserTimelineFilter.NOTES,
  replies: notes.UserTimelineFilter.WITH_REPLIES,
  media: notes.UserTimelineFilter.MEDIA,
  likes: notes.UserTimelineFilter.LIKES,
};
const OWN: Record<ProfileNotesTab, EmptyId> = {
  notes: "ownNotes",
  replies: "ownReplies",
  media: "ownMedia",
  likes: "ownLikes",
};
const EMPTY_EMOJI: Record<ProfileNotesTab, string> = {
  notes: "📝",
  replies: "📝",
  media: "🖼️",
  likes: "💗",
};

/**
 * One notes tab of a profile, as the web's: the pinned notes and the person's
 * notes, replies, media or likes, as far as the viewer may see them, read on
 * as the profile's page nears its end.
 */
function ProfileNotes({
  userId,
  isSelf,
  tab,
}: {
  userId: string;
  isSelf: boolean;
  tab: ProfileNotesTab;
}) {
  const { t } = useTranslation("notes");
  const timeline = useTimeline({ kind: "user", userId, filter: FILTERS[tab] });
  const deleted = useDeletedNotes();
  useProfileEnd(() => loadMore(timeline));
  // The same rows while the pages and the deleted notes are the same: the page's list is theirs.
  const pages = timeline.data?.pages;
  const gone = [...deleted].join(",");
  // biome-ignore lint/correctness/useExhaustiveDependencies: `gone` stands for `deleted`.
  const rows = useMemo(() => (pages ? timelineRows(pages, deleted) : []), [pages, gone]);
  if (timeline.isPending) return <Spinner />;
  if (timeline.isLoadingError)
    return (
      <LoadFailed error={timeline.error} namespace="notes" retry={() => void timeline.refetch()} />
    );
  if (rows.length === 0)
    return isSelf ? (
      <Nothing of={OWN[tab]} />
    ) : (
      <EmptyState emoji={EMPTY_EMOJI[tab]} title={t(`profile.empty.${tab}.other`)} />
    );
  return (
    <View testID={`profile-notes-${tab}`} className="-mx-4">
      <ProfileRows
        data={rows}
        keyExtractor={rowKey}
        renderItem={(row) => <TimelineRowView row={row} />}
      />
      <LoadMore query={timeline} />
    </View>
  );
}

/** What the person has been doing, by day, as far as the viewer may see it (ログ). */
function ProfileActivity({ user }: ProfileSectionProps) {
  const { t } = useTranslation("notes");
  const query = useUserActivity(user.id);
  useProfileEnd(() => loadMore(query));
  const pages = query.data?.pages;
  const rows = useMemo(
    () => (pages ? activityRows(pages.flatMap((page) => page.activities)) : []),
    [pages],
  );
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return <LoadFailed error={query.error} namespace="notes" retry={() => void query.refetch()} />;
  if (rows.length === 0) return <EmptyState emoji="🐾" title={t("profile.empty.activity")} />;
  return (
    <View testID="profile-activity">
      <ProfileRows
        data={rows}
        keyExtractor={(row) => row.key}
        getItemType={(row) => ("activity" in row ? "entry" : "day")}
        renderItem={(row) => (
          <View className="px-4 pb-1.5">
            {"activity" in row ? (
              <ActivityRow activity={row.activity} />
            ) : (
              <ActivityDayLabel day={row.day} />
            )}
          </View>
        )}
      />
      <LoadMore query={query} />
    </View>
  );
}

const NotesTab = ({ user, isSelf }: ProfileSectionProps) => (
  <ProfileNotes key="notes" userId={user.id} isSelf={isSelf} tab="notes" />
);
const RepliesTab = ({ user, isSelf }: ProfileSectionProps) => (
  <ProfileNotes key="replies" userId={user.id} isSelf={isSelf} tab="replies" />
);
const MediaTab = ({ user, isSelf }: ProfileSectionProps) => (
  <ProfileNotes key="media" userId={user.id} isSelf={isSelf} tab="media" />
);
const LikesTab = ({ user, isSelf }: ProfileSectionProps) => (
  <ProfileNotes key="likes" userId={user.id} isSelf={isSelf} tab="likes" />
);

/** A notes tab of the profile, for one of the person's timelines. */
const notesTab = (
  tab: ProfileNotesTab,
  order: number,
  Component: ComponentType<ProfileSectionProps>,
): ProfileSection => ({
  id: tab === "notes" ? "notes" : `notes-${tab}`,
  slot: "tab",
  order,
  label: `notes:profile.tabs.${tab}`,
  Component,
});

/** The person's notes as the profile's first tabs (ノート, 返信, メディア, いいね, ログ), their public lists, and "add to list". */
export default [
  notesTab("notes", 10, NotesTab),
  notesTab("replies", 20, RepliesTab),
  notesTab("media", 30, MediaTab),
  notesTab("likes", 50, LikesTab),
  {
    id: "notes-activity",
    slot: "tab",
    order: 90,
    label: "notes:profile.tabs.activity",
    Component: ProfileActivity,
  },
  {
    id: "notes-lists",
    slot: "tab",
    order: 70,
    label: "notelists:profile.listsTab",
    Component: ({ user }) => <ProfileLists user={user} />,
  },
  {
    id: "notes-add-to-list",
    slot: "menu",
    order: 10,
    label: "notelists:profile.addToList",
    shown: ({ isSelf, user }) => !isSelf && !user.deleted,
    Dialog: ({ user, open, onClose }) => (
      <AddToListSheet user={user} open={open} onClose={onClose} />
    ),
  },
] satisfies ProfileSection[];
