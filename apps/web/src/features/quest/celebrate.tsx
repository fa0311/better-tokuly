import {
  enqueue,
  type Loudness,
  loudness,
  REVEAL_GLYPHS,
  REVEAL_MS,
  REVEALS_WAITING,
} from "@tokuly/core/quest";
import type { Reveal } from "@tokuly/core/quest/live";
import { Suspense, useEffect } from "react";
import { create } from "zustand";
import { onDemand } from "#/components/on-demand";
import { celebrate as rainGlyphs } from "#/features/footprints";
import { dopamineFactor } from "#/lib/appearance";
import { cn } from "#/lib/cn";
import { useMediaQuery } from "#/lib/media-query";
import { usePersonBusy } from "#/lib/person-busy";
import { useCardPlace } from "#/lib/toast-room";

/**
 * How lively a celebration may be right now: the ドパガキ度 factor, and 0
 * whenever the device asks for reduced motion (the stylesheet silences CSS
 * animations for that preference, but `--dopa` still reads as the chosen
 * level there).
 */
export function motionFactor(): number {
  if (typeof window === "undefined") return 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return dopamineFactor();
}

export interface Shown {
  id: number;
  reveal: Reveal;
  loud: Exclude<Loudness, "toast">;
}

/** Reveals waiting their turn; the first one is on screen. */
const useReveals = create<{ queue: Shown[] }>(() => ({ queue: [] }));
let nextId = 0;
/**
 * Shows a reveal in proportion to the ドパガキ度 and says how it went:
 * `"toast"` means nothing was drawn (the level is low, or motion is off) and
 * the caller should say it in a toast instead. Reveals queue: each one waits
 * until the one before it has gone.
 */
export function reveal(item: Reveal): Loudness {
  const loud = loudness(motionFactor());
  if (loud === "toast") return loud;
  useReveals.setState(({ queue }) => ({
    queue: enqueue(queue, { id: ++nextId, reveal: item, loud }, REVEALS_WAITING),
  }));
  return loud;
}

/** Drops everything waiting (the account signed out). */
export function clearReveals(): void {
  useReveals.setState({ queue: [] });
}

export const dismiss = (id: number) =>
  useReveals.setState(({ queue }) => ({ queue: queue.filter((item) => item.id !== id) }));

const RevealCard = onDemand(() => import("./reveal-card").then((module) => module.RevealCard));

/**
 * Where reveals are drawn. The layer never takes input away from the page
 * under it: only the card's two buttons can be tapped (open what it is
 * about, close) and it leaves on its own. It would cover what is under it all
 * the same: it does not come up while the person writes or has something open,
 * and one that is up steps back when they begin, and comes again for its whole
 * time once they are done. It stands under the controls the page begins with and what is urgent (a running SOS, a call
 * that rings), clear of the toasts (`useCardPlace`): neither lies on the other's buttons. Where there is no room
 * for both it waits for those that are there.
 */
export function RevealLayer() {
  const next = useReveals((state) => state.queue[0]);
  const waiting = useReveals((state) => Math.max(0, state.queue.length - 1));
  const busy = usePersonBusy(next !== undefined);
  const phone = useMediaQuery("(max-width: 767px)");
  const place = useCardPlace(busy ? undefined : next?.id, phone);
  const current = place && next;

  const id = current?.id;
  const loud = current?.loud;
  const kind = current?.reveal.kind;
  useEffect(() => {
    if (id === undefined || !loud || !kind) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    // Its time begins as it is seen: over a slow connection the first one waits for its code.
    void RevealCard.preload().then(() => {
      if (gone) return;
      rainGlyphs(REVEAL_GLYPHS[kind]);
      timer = setTimeout(() => dismiss(id), REVEAL_MS[loud]);
    });
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [id, loud, kind]);

  if (!current || !place) return null;
  const full = current.loud === "full";
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 z-[65] flex justify-center px-4",
        full ? "items-center-safe" : "items-start",
      )}
      style={{
        top: `max(5rem, env(safe-area-inset-top), ${place.top}px)`,
        bottom: place.bottom,
      }}
    >
      {full && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 animate-fade-in"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--sun) 55%, transparent) 0%, color-mix(in srgb, var(--brand) 35%, transparent) 45%, transparent 75%)",
          }}
        />
      )}
      <Suspense fallback={null}>
        <RevealCard key={current.id} shown={current} waiting={waiting} />
      </Suspense>
    </div>
  );
}
