import { notes } from "@tokuly/api";
import type { ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ErrorNote, Spinner } from "#/components/page";
import { useProfileEnd } from "#/components/profile";
import { errorMessage } from "#/lib/errors";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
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
  if (timeline.isPending) return <Spinner />;
  if (timeline.isError)
    return <ErrorNote>{errorMessage(timeline.error, { namespace: "notes" })}</ErrorNote>;
  const rows = timelineRows(timeline.data.pages, deleted);
  if (rows.length === 0)
    return (
      <EmptyState
        emoji={EMPTY_EMOJI[tab]}
        title={t(`profile.empty.${tab}.${isSelf ? "self" : "other"}`)}
      />
    );
  return (
    <View testID={`profile-notes-${tab}`} className="-mx-4">
      {rows.map((row) => (
        <TimelineRowView key={rowKey(row)} row={row} />
      ))}
      <LoadMore query={timeline} />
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

/** The person's notes as the profile's first tabs (ノート, 返信, メディア, いいね), their public lists, and "add to list". */
export default [
  notesTab("notes", 10, NotesTab),
  notesTab("replies", 20, RepliesTab),
  notesTab("media", 30, MediaTab),
  notesTab("likes", 50, LikesTab),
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
