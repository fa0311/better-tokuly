import {
  FIRST_RUN_STEPS,
  type FirstRunStep,
  firstRunKey,
  firstRunSchema,
} from "@tokuly/core/session";
import { type ReactNode, Suspense, useSyncExternalStore } from "react";
import { onDemand } from "#/components/on-demand";
import { forgetDeviceMemory, readDeviceMemory, writeDeviceMemory } from "#/lib/device-memory";
import { useMe } from "#/stores/session";

// The steps' screens (with the map's, the friends' and the notifications' cards) load only for a
// first run that is shown: every other signed-in page carries just this.
const FirstRun = onDemand(() => import("./first-run").then((module) => module.FirstRun), "notice");

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const stepOf = (userId: string | null): FirstRunStep | null =>
  userId ? (readDeviceMemory(firstRunKey(userId), firstRunSchema)?.step ?? null) : null;

export function moveFirstRun(userId: string, step: FirstRunStep | null): void {
  if (step) writeDeviceMemory(firstRunKey(userId), { step });
  else forgetDeviceMemory(firstRunKey(userId));
  for (const listener of listeners) listener();
}

/** Sign-up made this account: its first run comes before the app, on this device. */
export function startFirstRun(userId: string): void {
  moveFirstRun(userId, FIRST_RUN_STEPS[0]);
}

/**
 * The first run after signing up, in place of the app (`children`) until it
 * is over: one step a screen, each skippable, the whole of it too. Where it
 * stands is kept for the account on this device, so a reload or a later visit
 * goes on from the same step, and the end removes it, so it never comes back.
 */
export function FirstRunGate({ children }: { children: ReactNode }) {
  const userId = useMe()?.user?.id ?? null;
  const step = useSyncExternalStore(
    subscribe,
    () => stepOf(userId),
    () => null,
  );
  if (!userId || !step) return children;
  return (
    <Suspense fallback={null}>
      <FirstRun key={step} userId={userId} step={step} />
    </Suspense>
  );
}
