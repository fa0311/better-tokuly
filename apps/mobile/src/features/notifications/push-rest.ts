import {
  NO_NUDGE,
  type NudgeRecord,
  NudgeRecordSchema,
  nudgeLater,
  nudgeMomentFits,
  nudgeMomentUsed,
  nudgeResting,
} from "@tokuly/core/nudge";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { readJson, writeJson } from "#/platform/secure-storage";
import { enablePush, usePush } from "./push";

/**
 * What was answered to the offers to turn push on: the floating one (`PushNudge`) and the inbox's card
 * (`PushPrompt`). "Later" to either rests both (`@tokuly/core/nudge`), as on the web.
 */

export type PushMoment = "welcome" | "friend" | "message";

const KEY = "tokuly.nudge.push";

interface PushRest {
  /** `null` until it was read from the phone. */
  record: NudgeRecord | null;
  moment: PushMoment | null;
  /** Answered in this run: the floating offer waits for the next start or a moment. */
  answered: boolean;
}

export const usePushRest = create<PushRest>(() => ({
  record: null,
  moment: null,
  answered: false,
}));

/** Reads what this phone keeps: whoever shows an offer needs it. */
export function useReadPushRest(): void {
  useEffect(() => {
    if (usePushRest.getState().record) return;
    void readJson(KEY, NudgeRecordSchema, NO_NUDGE)
      .catch(() => NO_NUDGE)
      .then((record) => usePushRest.setState({ record }));
  }, []);
}

function save(record: NudgeRecord): void {
  usePushRest.setState({ record });
  void writeJson(KEY, record).catch(() => undefined);
}

export function momentArrived(moment: PushMoment): void {
  const { record, moment: waiting } = usePushRest.getState();
  if (!record || waiting || !nudgeMomentFits(record, moment, Date.now())) return;
  save(nudgeMomentUsed(record, moment));
  usePushRest.setState({ moment, answered: false });
}

/** "Later": both offers rest. */
export function offerLater(): void {
  save(nudgeLater(usePushRest.getState().record ?? NO_NUDGE, Date.now()));
  usePushRest.setState({ moment: null, answered: true });
}

/** Whether the offers rest; `undefined` until what this phone keeps was read. */
export const offersRest = (record: NudgeRecord | null): boolean | undefined =>
  record ? nudgeResting(record, Date.now()) : undefined;

/** Turning push on from an offer. */
export function useTurnPushOn(): { busy: boolean; turnOn(): Promise<void> } {
  const [busy, setBusy] = useState(false);
  return {
    busy,
    turnOn: async () => {
      setBusy(true);
      await enablePush().catch(() => undefined);
      setBusy(false);
      // A "no" to the system's prompt is an answer too: rest as after "later".
      const now = usePush.getState();
      if (now.choice !== "on" || now.permission !== "granted") offerLater();
      else usePushRest.setState({ moment: null, answered: true });
    },
  };
}
