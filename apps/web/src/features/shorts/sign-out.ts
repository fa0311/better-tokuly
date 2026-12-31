import type { SignOutCleanup } from "#/seams/sign-out";
import { positions, windows } from "./feed/places";

/** How far each feed was swiped: the next account begins at the top of its own. */
export default {
  forget() {
    positions.clear();
    windows.clear();
  },
} satisfies SignOutCleanup;
