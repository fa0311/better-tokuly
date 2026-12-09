import type { ScreenEntry } from "#/seams/screens";

export default [
  // Titled by the screen.
  { name: "bookmarks", options: () => ({ title: "" }) },
] satisfies ScreenEntry[];
