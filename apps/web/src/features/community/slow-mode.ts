import { type SlowPosts, secondsLeft } from "@tokuly/core/community";
import { useEffect, useState } from "react";
import { create } from "zustand";

/** When the person may post in a channel again, as this browser knows it: told after every post (`afterPost`). */
export const useSlowMode = create<SlowPosts>(() => ({}));

/** Whole seconds until the person may post in the channel again, counting down; 0 when they may. */
export function useSlowWait(channelId: string | undefined): number {
  const until = useSlowMode((state) => (channelId ? state[channelId] : undefined));
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    setNow(Date.now());
    if (until <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [until]);
  return secondsLeft(until, now);
}
