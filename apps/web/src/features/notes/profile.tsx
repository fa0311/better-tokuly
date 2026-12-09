import { ListPlus } from "lucide-react";
import type { ProfileSection } from "#/seams/profile";
import { ProfileClipsLink } from "./clips-screen";
import { AddToListDialog, ProfileLists } from "./lists-profile";
import { ProfileNotes, type ProfileNotesTab } from "./profile-notes";

/** A notes tab of the profile, for one of the person's timelines. */
const notesTab = (tab: ProfileNotesTab, order: number) => ({
  id: tab,
  slot: "tab" as const,
  order,
  label: `notes:profile.tabs.${tab}`,
  Component: ({ user, isSelf }: { user: { id: string }; isSelf: boolean }) => (
    <ProfileNotes userId={user.id} isSelf={isSelf} tab={tab} />
  ),
});

/**
 * The person's notes as the profile's first tabs (ノート, 返信, メディア, いいね,
 * ログ), their public lists, their clips, and "add to list".
 */
export default [
  notesTab("notes", 10),
  notesTab("replies", 20),
  notesTab("media", 30),
  notesTab("likes", 50),
  notesTab("activity", 90),
  {
    id: "lists",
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
    icon: <ListPlus />,
    shown: ({ user, isSelf }) => !isSelf && !user.deleted,
    Dialog: AddToListDialog,
  },
  { id: "notes-clips", slot: "link", order: 30, Component: ProfileClipsLink },
] satisfies ProfileSection[];
