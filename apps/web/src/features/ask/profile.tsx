import type { ProfileSection } from "#/seams/profile";
import { ProfileAnswers, ProfileAskLink } from "./profile-ask";

/** The question box on a profile: the way in among the links, the newest answers further down. */
export default [
  {
    id: "ask-link",
    slot: "link",
    order: 10,
    Component: ({ user, isSelf }) => <ProfileAskLink user={user} isSelf={isSelf} />,
  },
  {
    id: "answers",
    slot: "tab",
    order: 60,
    label: "ask:profile.title",
    Component: ({ user, isSelf }) => <ProfileAnswers user={user} isSelf={isSelf} />,
  },
] satisfies ProfileSection[];
