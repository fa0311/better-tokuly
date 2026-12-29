import { type common, errorReason, type social } from "@tokuly/api";
import {
  askForBump,
  bumpEffect,
  type ClaimProblem,
  claimProblem,
  PRECISE_ENOUGH_METERS,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { nameAsGiven } from "#/components/identity";
import { staysFor, toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage, reasonText } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { interactionClient } from "./data";
import { emitEffect, sayEffect } from "./effects";
import { reportFreshFix } from "./fresh-fix";

/**
 * What is thrown at a friend's pin: reactions, a buzz, knocks, and the bump of two phones in one
 * place. Each says in a toast what came of it.
 */

/** What the friend is called where it was sent from. */
type Whom = { user: common.UserSummary; name: string };

/** Sends it as the account that tapped; a refusal is said, and answers `false`. */
async function send<Answer>(
  request: () => Promise<Answer>,
  said: (answer: Answer) => void,
): Promise<boolean> {
  try {
    const answer = await asAccount(request);
    if (answer === undefined) return false;
    said(answer);
    return true;
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "map" }));
    return false;
  }
}

export const throwReaction = (
  userIds: string[],
  reaction: { kind: social.MapReactionKind; emoji?: string; stampId?: string },
  intensity: number,
) =>
  send(
    () => interactionClient().sendMapReaction({ userIds, intensity, ...reaction }),
    ({ reactions }) => {
      for (const reaction of reactions)
        emitEffect({ kind: "reaction", reaction, direction: "outgoing" });
      say(MAP_ANSWERS, "reactions.sent");
    },
  );

export const buzz = ({ user, name }: Whom) =>
  send(
    () => interactionClient().buzz({ userId: user.id }),
    () => say(MAP_ANSWERS, "nudge.buzzSent", { name }),
  );

export const knock = ({ user, name }: Whom, count = 1) =>
  send(
    () => interactionClient().knock({ userId: user.id, count }),
    () => say(MAP_ANSWERS, "nudge.knockSent", { name, count }),
  );

/** A refused position, with a retry. */
const showClaimProblem = (problem: ClaimProblem, retry: () => void): void =>
  void toast.error(reasonText(problem) ?? "", {
    duration: staysFor(),
    action: { label: i18n.t("common:actions.retry"), onClick: retry },
  });

let bumping = false;

/** One bump: this phone shakes here and now, and somebody beside it does the same within seconds. */
export async function tryBump(myId: string | undefined, intensity = 1.5): Promise<void> {
  if (bumping) return;
  bumping = true;
  // The bump is of the account that tapped, also after the wait for a position.
  const owner = currentAccount();
  const waiting = toast.loading(i18n.t("map:bump.waiting"));
  try {
    const own = await reportFreshFix();
    if (!own) return void say(MAP_ANSWERS, "bump.needLocation");
    // An approximate position is refused anyway: said without asking.
    if (own.accuracyMeters > PRECISE_ENOUGH_METERS)
      return showClaimProblem("LOCATION_TOO_COARSE", () => void tryBump(myId, intensity));
    const bump = await asAccount(
      async () => ({
        met: await askForBump(interactionClient(), own, intensity),
      }),
      owner,
    );
    if (!bump) return;
    const effect = bump.met && bumpEffect(bump.met, myId);
    if (!effect) return void say(MAP_ANSWERS, "bump.nobody");
    if (bump.met?.friendRequestCreated)
      say(MAP_ANSWERS, "bump.requestSent", { name: nameAsGiven({ user: effect.with }) });
    else if (!emitEffect(effect)) sayEffect(effect);
  } catch (error) {
    const problem = claimProblem(errorReason(error));
    if (problem) showClaimProblem(problem, () => void tryBump(myId, intensity));
    else toast.error(errorMessage(error, { namespace: "map" }));
  } finally {
    toast.dismiss(waiting);
    bumping = false;
  }
}
