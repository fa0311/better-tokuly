import type { AccountLifecycle } from "#/seams/lifecycle";
import { useHanded } from "./shared";

/** What one account chose to share into a composer is not the next account's. */
export default {
  forget() {
    useHanded.getState().clear();
  },
} satisfies AccountLifecycle;
