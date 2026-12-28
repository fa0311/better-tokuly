import type { ReactNode } from "react";

/**
 * Stands in for expo-router's `Stack` in a test: a screen's header buttons are drawn where the
 * screen sets them. In a `jest.mock` factory: `Stack: jest.requireActual("#/testing/header").Stack`.
 */
export const Stack = {
  Screen: ({ options }: { options?: { headerRight?(): ReactNode } }) =>
    options?.headerRight?.() ?? null,
};
