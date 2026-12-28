import type { ProfileSection } from "#/seams/profile";
import { ProfileCollectionsLink } from "./collection-screen";

/** What the person put into collections for everybody to see. */
export default [
  { id: "collections", slot: "link", order: 30, Component: ProfileCollectionsLink },
] satisfies ProfileSection[];
