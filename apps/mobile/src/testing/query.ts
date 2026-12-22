import type { QueryClient, QueryClientConfig } from "@tanstack/react-query";
import { type Ownership, WriteClient } from "@tokuly/core/query";

const STAYS: Ownership = { maySend: () => true, mayHear: () => true };

/**
 * A query client for a test, with what a write is by default (`WriteClient`), for one account that
 * stays: suites mock the session each in its own way, and a switch in them is seen by `asAccount`.
 * What the app's own client does at a switch is tested with `createQueryClient` (`lib/query`), or
 * here with `ownerOf` as the `owner`.
 *
 * Its cache is never garbage-collected: a collection is a timer (five minutes by default) that
 * outlives the test and keeps jest from exiting.
 */
export function testQueryClient(
  { defaultOptions, ...config }: QueryClientConfig = {},
  owner: () => Ownership = () => STAYS,
): QueryClient {
  return new WriteClient(owner, {
    ...config,
    defaultOptions: {
      ...defaultOptions,
      queries: { ...defaultOptions?.queries, gcTime: Number.POSITIVE_INFINITY },
      mutations: { ...defaultOptions?.mutations, gcTime: Number.POSITIVE_INFINITY },
    },
  });
}
