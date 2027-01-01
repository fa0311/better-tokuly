import type { QueryClient } from "@tanstack/query-core";
import { plans } from "@tokuly/api";
import type { TFunction } from "i18next";
import type { ClientSource } from "../query";
import type { Tint } from "../tokens/tints";
import { answerPlan, patchFreeStatuses, showMyRsvp } from "./cache";
import { planKeys as keys } from "./keys";

const { GOING, MAYBE, WAITLISTED, INTERESTED, INVITED, DECLINED } = plans.Rsvp;

/** The four answers to a plan, in their one order, whoever's plan it is. Without a `tint`: a quiet ground. */
const CHOICES: readonly {
  rsvp: plans.Rsvp;
  key: "going" | "maybe" | "declined" | "interested";
  emoji: string;
  tint?: Tint;
}[] = [
  { rsvp: GOING, key: "going", emoji: "🙌", tint: "lime" },
  { rsvp: MAYBE, key: "maybe", emoji: "🤔", tint: "sun" },
  { rsvp: DECLINED, key: "declined", emoji: "🙏" },
  { rsvp: INTERESTED, key: "interested", emoji: "⭐", tint: "mint" },
];

/**
 * The answers as they are offered: a full plan's 「行く」 says that it is its waitlist one joins.
 * `others`: what else the label may say while it is on screen, whose room is kept.
 */
export function rsvpChoices(t: TFunction<"plans">, plan: plans.Plan) {
  const isIn = plan.myRsvp === GOING || plan.myRsvp === WAITLISTED;
  const waits = plan.placesLeft === 0 && !isIn;
  return CHOICES.map((choice) => ({
    ...choice,
    label: t(choice.key === "going" && waits ? "rsvp.joinWaitlist" : `rsvp.${choice.key}`),
    others:
      choice.key === "going" && plan.capacity > 0 ? [t("rsvp.going"), t("rsvp.joinWaitlist")] : [],
  }));
}

/** The people of a plan by answer: going first, then maybe, waiting, interested, not answered, declined. */
export const RSVP_ORDER = [GOING, MAYBE, WAITLISTED, INTERESTED, INVITED, DECLINED];

/** The caller among a plan's people. */
export const myPart = (
  { participants }: Pick<plans.Plan, "participants">,
  myId: string | undefined,
): plans.PlanParticipant | undefined => participants.find(({ user }) => user?.id === myId);

/**
 * Answers a plan: shown at once, confirmed by the server. Only the answer goes back when it is refused, whatever
 * else arrived meanwhile stays, and the refusal is thrown on.
 */
export async function respondToPlan(
  queryClient: QueryClient,
  client: ReturnType<ClientSource<typeof plans.PlanService>>,
  planId: string,
  { rsvp, comment = "" }: { rsvp: plans.Rsvp; comment?: string },
): Promise<plans.RespondToPlanResponse> {
  // A read on its way would put the old answer back over this one.
  await queryClient.cancelQueries({ queryKey: keys.plan(planId) });
  const before = showMyRsvp(queryClient, planId, rsvp);
  try {
    const answer = await answerPlan(
      queryClient,
      planId,
      client.respondToPlan({ planId, rsvp, comment: comment.trim() }),
    );
    // Who is going shares what was paid for everyone.
    void queryClient.invalidateQueries({ queryKey: keys.split(planId) });
    return answer;
  } catch (error) {
    if (before !== undefined) showMyRsvp(queryClient, planId, before);
    void queryClient.invalidateQueries({ queryKey: keys.plan(planId) });
    throw error;
  }
}

/** Shows a friend's ひま as answered by the caller or not, on the board and on their profile. */
function markFree(queryClient: QueryClient, userId: string, answeredByMe: boolean): void {
  patchFreeStatuses(queryClient, (statuses) =>
    statuses.map((status) => (status.user?.id === userId ? { ...status, answeredByMe } : status)),
  );
  queryClient.setQueryData<plans.FreeStatus | null>(
    keys.freeStatus(userId),
    (status) => status && { ...status, answeredByMe },
  );
}

/**
 * "あそぼ！" to a friend's ひま, with a few words or none: shown as sent at once, and taken back when it is refused,
 * which is thrown on. The answer brings a plan for the two, ready to be edited.
 */
export async function answerFree(
  queryClient: QueryClient,
  client: ReturnType<ClientSource<typeof plans.FreeService>>,
  { status, message = "" }: { status: plans.FreeStatus; message?: string },
): Promise<plans.AnswerFreeStatusResponse> {
  const userId = status.user?.id ?? "";
  markFree(queryClient, userId, true);
  try {
    return await client.answerFreeStatus({ userId, message: message.trim() });
  } catch (error) {
    markFree(queryClient, userId, status.answeredByMe);
    // A status that is gone should leave the board.
    void queryClient.invalidateQueries({ queryKey: keys.freeFriends });
    void queryClient.invalidateQueries({ queryKey: keys.freeStatuses });
    throw error;
  }
}
