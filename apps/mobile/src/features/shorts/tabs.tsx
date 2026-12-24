import type { TabEntry } from "#/seams/tabs";

/** みる opens on the shorts, full screen (`watch-tab-screen`). */
export default [
  { name: "shorts", primary: "watch", noHeader: true, width: "full" },
] satisfies TabEntry[];
