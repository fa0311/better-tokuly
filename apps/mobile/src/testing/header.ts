import { type ReactNode, useEffect } from "react";

let title: string | undefined;

/** The title the screen last gave its header; none when it left the route's own. */
export const titleOfHeader = () => title;

/**
 * Stands in for expo-router's `Stack` in a test: a screen's header buttons are drawn where the
 * screen sets them, and its title is told by `titleOfHeader`. In a `jest.mock` factory:
 * `Stack: jest.requireActual("#/testing/header").Stack`.
 */
export const Stack = {
  Screen: function Screen({
    options,
  }: {
    options?: { title?: string; headerRight?(): ReactNode };
  }) {
    const given = options?.title;
    useEffect(() => {
      title = given;
      return () => {
        title = undefined;
      };
    }, [given]);
    return options?.headerRight?.() ?? null;
  },
};
