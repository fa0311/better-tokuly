import { CardTopics } from "@tokuly/core/query";
import { useEffect, useEffectEvent } from "react";
import { realtime } from "#/lib/realtime";

export const cardTopics = new CardTopics(realtime);

/**
 * Follows a realtime topic while the calling card is mounted, within the budget (`CardTopics`); nothing without
 * one. `spare`: the caller is one of many rows.
 */
export function useCardTopic(
  topic: string | undefined,
  readAgain?: () => void,
  spare = false,
): void {
  const again = useEffectEvent(() => readAgain?.());
  useEffect(
    () => (topic ? cardTopics.follow(topic, () => again(), { spare }) : undefined),
    [topic, spare],
  );
}
