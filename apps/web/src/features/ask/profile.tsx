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
    id: "ask-answers",
    slot: "content",
    order: 10,
    Component: ({ user }) => <ProfileAnswers user={user} />,
  },
] satisfies ProfileSection[];
