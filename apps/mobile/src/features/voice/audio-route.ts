import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePermission } from "#/components/permission";
import { useAppInFront } from "#/lib/app-state";
import { takeHeadset } from "#/lib/livekit";
import {
  type AudioOutputs,
  type AudioRoute,
  audioOutputs,
  chooseAudioRoute,
  watchAudioOutputs,
} from "#/platform/audio-route";

/** A choice shows at once; for this long an answer that still says otherwise is the old route. */
const SETTLE_MS = 3000;

/** Where a call's sound starts without headphones: a video call is held away from the ear. */
export const startRoute = (video: boolean): "speaker" | "earpiece" =>
  video ? "speaker" : "earpiece";

/** The headphones that came since `before`: the sound goes to them, whatever was chosen until then. */
export function arrived(before: AudioRoute[], now: AudioRoute[]): AudioRoute | undefined {
  return (["bluetooth", "headset"] as const).find(
    (route) => now.includes(route) && !before.includes(route),
  );
}

/** The route to show: the one just chosen until the system has moved there, else the one in use. */
export function routeShown(
  now: AudioOutputs,
  chosen: { route: AudioRoute; until: number } | null,
  time: number,
): AudioRoute | null {
  return chosen && time < chosen.until && now.routes.includes(chosen.route)
    ? chosen.route
    : now.inUse;
}

/** With the loudspeaker and the earpiece alone, a tap goes to the other one; else null: ask. */
export function otherRoute(now: AudioOutputs): AudioRoute | null {
  if (now.routes.some((route) => route === "headset" || route === "bluetooth")) return null;
  return now.routes.find((route) => route !== now.inUse) ?? null;
}

/**
 * The rows of an open list: those it opened with keep their places, gone or not, and what came
 * meanwhile is under them.
 */
export function rowsOf(
  opened: AudioRoute[],
  now: AudioRoute[],
): { route: AudioRoute; gone: boolean }[] {
  return [...opened, ...now.filter((route) => !opened.includes(route))].map((route) => ({
    route,
    gone: !now.includes(route),
  }));
}

/**
 * Where the call's sound comes out, followed while the app is on screen, and the way to change it.
 * Null until the call is connected and the system has answered.
 */
export function useAudioRoute(connected: boolean): {
  outputs: AudioOutputs | null;
  choose(route: AudioRoute): Promise<void>;
} {
  const { t } = useTranslation("mobile");
  const inFront = useAppInFront();
  const { state, ask } = usePermission("bluetooth", {
    title: t("headset.title"),
    reason: t("headset.body"),
    fallback: t("headset.fallback"),
  });
  const headsetAllowed = state === "granted";
  const [outputs, setOutputs] = useState<AudioOutputs | null>(null);
  const latest = useRef<AudioOutputs | null>(null);
  const chosen = useRef<{ route: AudioRoute; until: number } | null>(null);

  const show = useCallback((now: AudioOutputs) => {
    const before = latest.current;
    latest.current = now;
    if (before?.inUse !== now.inUse || before.routes.join() !== now.routes.join()) setOutputs(now);
  }, []);

  const go = useCallback(
    async (route: AudioRoute) => {
      chosen.current = { route, until: Date.now() + SETTLE_MS };
      if (latest.current) show({ ...latest.current, inUse: route });
      // Refused by the system: the next look shows where the sound is.
      await chooseAudioRoute(route).catch(() => {
        chosen.current = null;
      });
    },
    [show],
  );

  useEffect(() => {
    if (!connected || !inFront) return;
    let live = true;
    const look = async () => {
      const now = await audioOutputs().catch(() => null);
      // None at all: the audio session is only starting.
      if (!live || !now?.routes.length) return;
      const came = latest.current && arrived(latest.current.routes, now.routes);
      show({ ...now, inUse: routeShown(now, chosen.current, Date.now()) });
      if (came && (came !== "bluetooth" || headsetAllowed)) await go(came);
    };
    void look();
    const stop = watchAudioOutputs(() => void look());
    return () => {
      live = false;
      stop();
    };
  }, [connected, inFront, headsetAllowed, show, go]);

  return {
    outputs,
    choose: async (route) => {
      if (route === "bluetooth" && !headsetAllowed) {
        if (!(await ask())) return;
        await takeHeadset();
      }
      await go(route);
    },
  };
}
