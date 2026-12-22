import { withdrawConfirms } from "#/components/confirm";
import { toast } from "#/components/toast";
import type { AccountLifecycle } from "#/seams/lifecycle";

/** What was asked of the account that left, and told to it, is not the next one's to answer or read. */
export default {
  forget: () => {
    withdrawConfirms();
    toast.dismiss();
  },
} satisfies AccountLifecycle;
