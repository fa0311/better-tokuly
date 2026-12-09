import { ListPlus } from "lucide-react";
import type { ProfileSection } from "#/seams/profile";
import { ProfileClipsLink } from "./clips-screen";
import { AddToListDialog, ProfileLists } from "./lists-profile";
import { ProfileNotes } from "./profile-notes";

/** The person's notes with their tabs, their public lists, their clips, and "add to list". */
export default [
  {
    id: "notes",
    slot: "content",
    order: 20,
    Component: ({ user, isSelf }) => <ProfileNotes userId={user.id} isSelf={isSelf} />,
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
  {
    id: "notes-lists",
    slot: "content",
    order: 30,
    Component: ({ user }) => <ProfileLists user={user} />,
  },
  { id: "notes-clips", slot: "link", order: 30, Component: ProfileClipsLink },
] satisfies ProfileSection[];
