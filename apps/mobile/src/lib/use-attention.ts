import { holdAttention } from "@tokuly/core/attention";
import { useEffect } from "react";
import { useScreenInFront } from "./screen-in-front";

/**
 * While `busy` on the screen in front, nothing the app would do by itself happens: the next video
 * waits. Words left on a screen further back do not hold up the one in front.
 */
export function useAttention(busy: boolean): void {
  const held = useScreenInFront() && busy;
  useEffect(() => (held ? holdAttention() : undefined), [held]);
}
