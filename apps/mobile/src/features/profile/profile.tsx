import type { ProfileSection } from "#/seams/profile";
import { ProfileBook } from "./profile-book";

export default [
  { id: "profile-book", slot: "card", order: 90, Component: ProfileBook },
] satisfies ProfileSection[];
