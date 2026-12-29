import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "spaces/index" },
  { name: "spaces/[id]", covers: true, options: () => ({ title: "" }) },
] satisfies ScreenEntry[];
