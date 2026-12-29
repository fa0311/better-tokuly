import type { community } from "@tokuly/api";
import { type SlowPosts, secondsLeft } from "@tokuly/core/community";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { create } from "zustand";
import { useNowUntil } from "#/lib/clock";
import { NS } from "./data";
import { useDurationLabel } from "./parts";

/** When the person may post in a channel again, as this phone knows it: told after every post (`afterPost`). */
export const useSlowMode = create<SlowPosts>(() => ({}));

/** Whole seconds until the person may post in the channel again, counting down; 0 when they may. */
export function useSlowWait(channelId: string | undefined): number {
  const until = useSlowMode((state) => (channelId ? state[channelId] : undefined));
  return secondsLeft(until, useNowUntil(until, 1000));
}

/** Slow mode and the wait it leaves, for a composer. */
export function SlowModeLine({ channel, wait }: { channel: community.Channel; wait: number }) {
  const { t } = useTranslation(NS);
  const durationLabel = useDurationLabel();
  if (channel.slowModeSeconds <= 0) return null;
  return (
    <Text
      testID="slow-mode"
      accessibilityLiveRegion="polite"
      className="px-1 text-xs font-bold text-ink-faint"
    >
      {`🐢 ${
        wait > 0
          ? t("slow.wait", { count: wait })
          : t("slow.on", { interval: durationLabel(channel.slowModeSeconds) })
      }`}
    </Text>
  );
}
