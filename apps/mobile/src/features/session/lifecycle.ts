import { withdrawConfirms } from "#/components/confirm";
import type { AccountLifecycle } from "#/seams/lifecycle";

/** A question asked of the account that left is not the next one's to answer. */
export default { forget: withdrawConfirms } satisfies AccountLifecycle;
