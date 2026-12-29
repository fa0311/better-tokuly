import { errorReason } from "@tokuly/api";
import {
  askForBump,
  bumpEffect,
  type ClaimProblem,
  claimProblem,
  PRECISE_ENOUGH_METERS,
  shakeListener,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { useEffect } from "react";
import { toast } from "sonner";
import { nameAsGiven } from "#/components/identity";
import { errorMessage, reasonText } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { interactionClient } from "./data";
import { emitEffect, sayEffect } from "./effects";
import { reportFreshFix } from "./own-location";

let bumping = false;

/** A refused position, with a retry. */
function showClaimProblem(problem: ClaimProblem, retry: () => void): void {
  toast.error(reasonText(problem) ?? "", {
    action: { label: i18n.t("actions.retry"), onClick: retry },
  });
}

/**
 * One bump attempt: tells the server "I shook here, now" and waits a few
 * seconds for someone nearby to do the same. Returns whether a bump happened.
 */
export async function tryBump(myId: string | undefined, intensity = 1.5): Promise<boolean> {
  const t = (key: string) => i18n.t(key, { ns: "map" });
  if (!useLocations.getState().own) {
    say(MAP_ANSWERS, "bump.needLocation");
    return false;
  }
  if (bumping) return false;
  bumping = true;
  const waiting = toast.loading(t("bump.waiting"));
  try {
    // The server takes a shake only where our own latest fix puts us: send a fresh one first.
    const own = (await reportFreshFix()) ?? useLocations.getState().own;
    if (!own) {
      say(MAP_ANSWERS, "bump.needLocation");
      return false;
    }
    // Approximate location (an OS setting) is refused anyway: say so without asking.
    if (own.accuracyMeters > PRECISE_ENOUGH_METERS) {
      showClaimProblem("LOCATION_TOO_COARSE", () => void tryBump(myId, intensity));
      return false;
    }
    // The other person has a few seconds to shake too.
    const bump = await askForBump(interactionClient(), own, intensity);
    if (bump) {
      if (bump.friendRequestCreated) {
        const other = bump.participants.find((participant) => participant.id !== myId);
        say(MAP_ANSWERS, "bump.requestSent", { name: nameAsGiven({ user: other }) });
      } else {
        const effect = bumpEffect(bump, myId);
        if (effect && !emitEffect(effect)) sayEffect(effect);
      }
      return true;
    }
    say(MAP_ANSWERS, "bump.nobody");
    return false;
  } catch (error) {
    const problem = claimProblem(errorReason(error));
    if (problem) showClaimProblem(problem, () => void tryBump(myId, intensity));
    else toast.error(errorMessage(error, { namespace: "map" }));
    return false;
  } finally {
    toast.dismiss(waiting);
    bumping = false;
  }
}

/**
 * Shaking the phone while the map is open is a bump, like in the original.
 * Only where the browser hands out motion events without asking (Android);
 * everywhere else the bump button does the same.
 */
export function useShakeToBump(): void {
  const myId = useMe()?.user?.id;
  useEffect(() => {
    if (typeof DeviceMotionEvent === "undefined" || "requestPermission" in DeviceMotionEvent)
      return;
    const hear = shakeListener((intensity) => void tryBump(myId, intensity));
    const onMotion = ({ accelerationIncludingGravity: a }: DeviceMotionEvent) => {
      if (a && document.visibilityState === "visible")
        hear({ x: a.x ?? 0, y: a.y ?? 0, z: a.z ?? 0 });
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [myId]);
}
