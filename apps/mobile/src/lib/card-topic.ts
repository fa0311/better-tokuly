import { CardTopics } from "@tokuly/core/query";
import { useEffect, useEffectEvent } from "react";
import { realtime } from "#/lib/realtime";

export const cardTopics = new CardTopics(realtime);

/** Follows a realtime topic while the calling card is mounted, within the budget (`CardTopics`); nothing without one. */
export function useCardTopic(topic: string | undefined, readAgain?: () => void): void {
  const again = useEffectEvent(() => readAgain?.());
  useEffect(() => (topic ? cardTopics.follow(topic, () => again()) : undefined), [topic]);
}
