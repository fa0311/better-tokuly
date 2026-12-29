import type { social } from "@tokuly/api";

/** Whether the viewer starred this friend, by their 親友 (`friendQueries.best`), which hold every starred one. */
export const isStarred = (best: readonly social.Friend[] | undefined, userId: string) =>
  best?.some((friend) => friend.favorite && friend.user?.id === userId) ?? false;
