import type { ScreenEntry } from "#/seams/screens";

export default [
  // The page's own title replaces it once it has loaded.
  { name: "web", options: () => ({ title: "" }) },
] satisfies ScreenEntry[];
