import * as v from "valibot";

/**
 * The first run after signing up (`docs/develop/ui.md`, "Permissions and the
 * first run"): one step a screen, in this order. Each can be skipped, and each
 * stays in the settings afterwards; none changes a default by itself (a minor's
 * stay as sign-up set them), it only offers what the person may turn on.
 */
export const FIRST_RUN_STEPS = ["profile", "location", "notifications", "friends"] as const;

export type FirstRunStep = (typeof FIRST_RUN_STEPS)[number];

/**
 * Where an account's first run stands on this device, while it is not over:
 * the step to show. Written at sign-up, moved on at every step, removed at the
 * end or when the whole run is skipped, so it is never shown twice. One entry
 * per account; it goes with the account's other entries at sign-out.
 */
export const firstRunKey = (userId: string) => `tokuly.firstRun.${userId}`;

export const firstRunSchema = v.object({ step: v.picklist(FIRST_RUN_STEPS) });

export type FirstRun = v.InferOutput<typeof firstRunSchema>;

/** The step after `step`, or `null` after the last one. */
export function nextFirstRunStep(step: FirstRunStep): FirstRunStep | null {
  return FIRST_RUN_STEPS[FIRST_RUN_STEPS.indexOf(step) + 1] ?? null;
}
