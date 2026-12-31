import type { FeedWindow } from "./window";

/** Where the viewer was in each feed, so coming back from a hashtag page lands on the same short. */
export const positions = new Map<string, number>();

/** Each feed's feedWindow, so coming back to a feed whose front pages were let go keeps its positions. */
export const windows = new Map<string, FeedWindow>();
