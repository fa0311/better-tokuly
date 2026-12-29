import { type community, errorReason } from "@tokuly/api";
import { secondsLeft, slowUntil } from "@tokuly/core/community";
import { useEffect, useState } from "react";
import { create } from "zustand";

/** When the person may post in a channel again, as this browser knows it. */
const useSlowMode = create<Record<string, number>>(() => ({}));

/** Call after a post in a channel went through, or with why it was refused. */
export function noteSlowPost(
  c: community.Community,
  channel: community.Channel,
  refusal?: unknown,
) {
  if (refusal !== undefined && errorReason(refusal) !== "SLOW_MODE") return;
  const what = refusal === undefined ? "posted" : "refused";
  const until = slowUntil(c, channel, what, Date.now());
  if (until !== undefined) useSlowMode.setState({ [channel.id]: until });
}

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
