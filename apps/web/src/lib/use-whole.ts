import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useEffect } from "react";

/** Reads a list to its end; `true` while there is more to come. */
export function useWhole<Page>(list: UseInfiniteQueryResult<InfiniteData<Page>>): boolean {
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = list;
  const more = hasNextPage && !isFetchNextPageError;
  useEffect(() => {
    if (more && !isFetching) void fetchNextPage();
  }, [more, isFetching, fetchNextPage]);
  return more;
}
