import type { BoardSort } from "@tokuly/core/community/boards";
import { BOARD_WINDOWS, type BoardWindow } from "@tokuly/core/community/windows";

export interface BoardSearch {
  channel?: string;
  sort?: BoardSort;
  window?: BoardWindow;
  tag?: string;
}

export function parseBoardSearch(search: Record<string, unknown>): BoardSearch {
  const text = (value: unknown) => (typeof value === "string" && value ? value : undefined);
  const sort = text(search.sort);
  const window = text(search.window);
  return {
    channel: text(search.channel),
    sort: sort === "new" || sort === "top" ? sort : undefined,
    window: BOARD_WINDOWS.find((each) => each === window && each !== "all"),
    tag: text(search.tag),
  };
}
