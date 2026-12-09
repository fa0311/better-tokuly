import { HUB_BADGE } from "#/seams/hub";
import type { TabEntry } from "#/seams/tabs";

/** The own profile, with the hub's entries under it: the tab counts what waits behind them. */
export default [{ name: "me", primary: "me", badge: HUB_BADGE }] satisfies TabEntry[];
