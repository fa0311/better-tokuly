/**
 * What the plans area ("あそぶ": free-time status, plans, date polls,
 * countdowns) shares with other features.
 *
 *   <FreeRow />   // who is free right now, as a guest on another screen: one row of one height
 *   startPlan({ inviteeIds: [user.id] })      // then navigate to `/plans/new`: the form opens prefilled
 *
 * The strip keeps itself current from the realtime connection and needs
 * nothing around it; it leads to `/plans/free`.
 */
export { useBirthdays, useFreeBoard } from "./api";
export { type PlanDraft, setPlanDraft as startPlan } from "./draft";
export { FreeRow } from "./free/free-strip";
