import type { ScreenEntry } from "#/seams/screens";

export default [
  { name: "spaces/index" },
  { name: "spaces/[id]", options: () => ({ title: "" }) },
  { name: "spaces/hangouts/[id]", options: () => ({ title: "" }) },
] satisfies ScreenEntry[];
