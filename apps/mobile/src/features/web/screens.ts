import type { ScreenEntry } from "#/seams/screens";

export default [
  // The web lays its page out for the width it gets. The page's own title replaces it once it has loaded.
  { name: "web", width: "full", options: () => ({ title: "" }) },
] satisfies ScreenEntry[];
