import { act } from "@testing-library/react-native";
import { useEffect } from "react";

const holding = new Set<symbol>();

/** `usePreventRemove` where the router is mocked: what it was told is what `asksToLeave` says. */
export function usePreventRemove(prevents: boolean): void {
  useEffect(() => {
    if (!prevents) return;
    const screen = Symbol("screen");
    holding.add(screen);
    return () => void holding.delete(screen);
  }, [prevents]);
}

/** Whether leaving what is on the screen asks first. */
export const asksToLeave = (): boolean => holding.size > 0;

/** Does the first change to a screen: untouched it may be left, changed it asks. */
export async function firstChange(change: () => unknown): Promise<void> {
  expect(asksToLeave()).toBe(false);
  await act(async () => void (await change()));
  expect(asksToLeave()).toBe(true);
}
