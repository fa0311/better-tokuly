import type { AccountLifecycle } from "#/seams/lifecycle";
import { clearWidget, readSnapshot } from "./widget";

/**
 * The widget shows the account in use and nobody else: it is empty, and nothing of it is left on
 * the device, once that account leaves (a sign-out, a switch, another one added, one set aside for
 * its second factor), once its session has ended, and at a start that finds nobody in.
 */
export default {
  forget: () => void clearWidget(),
  whileNobodyIn: clearWidget,
  keepOnly: async (sessionIds) => {
    const snapshot = readSnapshot();
    if (!snapshot || !sessionIds.has(snapshot.sessionId)) await clearWidget();
  },
} satisfies AccountLifecycle;
