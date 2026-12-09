import { router } from "expo-router";
import type { ProfileSection } from "#/seams/profile";

/** In a friend's more sheet: a new plan with them already invited. */
export default [
  {
    id: "plans",
    slot: "menu",
    order: 20,
    label: "mobile:plans.inviteToPlan",
    shown: ({ isFriend, isSelf }) => isFriend && !isSelf,
    onSelect: ({ user }) =>
      router.push(
        `/plans/new?invite=${encodeURIComponent(user.id)}&handle=${encodeURIComponent(user.handle)}`,
      ),
  },
] satisfies ProfileSection[];
