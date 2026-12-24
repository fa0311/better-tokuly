import { keepPreviousData } from "@tanstack/query-core";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { type ClientSource, nextCursor } from "../query";

type MiniApps = ClientSource<typeof dev.MiniAppService>;

/** Query keys of mini apps; all start with `miniapps`. */
export const miniAppKeys = {
  all: ["miniapps"] as const,
  /** A mini app as the caller opens it, with what they granted: the approved copy, or their own draft. */
  app: (appId: string, draft = false) =>
    ["miniapps", "app", appId, draft ? "draft" : "approved"] as const,
  /** Both copies of one mini app. */
  copies: (appId: string) => ["miniapps", "app", appId] as const,
  /** Whether the caller has developer mode on. */
  developerMode: ["miniapps", "developer-mode"] as const,
  scopes: ["miniapps", "scopes"] as const,
  /** The manifest and review of an application the caller owns. */
  review: (appId: string) => ["miniapps", "review", appId] as const,
  /** Approved mini apps people can open, as the store lists them for a search ("" for all). */
  store: (query: string) => ["miniapps", "store", query] as const,
  /** The mini apps the caller opened and has not removed. */
  mine: ["miniapps", "mine"] as const,
  /** Staff: manifests waiting for review. */
  queue: ["miniapps", "queue"] as const,
};

export const miniAppQueries = {
  /** Never retried: a mini app that is not there is not coming back on its own. */
  app: (client: MiniApps, appId: string, draft = false) => ({
    queryKey: miniAppKeys.app(appId, draft),
    queryFn: () => client().getMiniApp({ appId, draft }),
    retry: false,
    staleTime: 60_000,
  }),
  /** The store, newest approvals first: a page at a time. */
  store: (client: MiniApps, query: string) => ({
    queryKey: miniAppKeys.store(query),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listMiniApps({ query, page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    staleTime: 60_000,
    // While a new search is on its way, the last results stay: the list does not empty into a
    // spinner at every pause in typing.
    placeholderData: keepPreviousData,
  }),
  /** The caller's own, last opened first: a page at a time. */
  mine: (client: MiniApps) => ({
    queryKey: miniAppKeys.mine,
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listMyMiniApps({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),
  developerMode: (client: MiniApps) => ({
    queryKey: miniAppKeys.developerMode,
    queryFn: async () => (await client().getDeveloperMode({})).on,
  }),
  scopes: (client: MiniApps) => ({
    queryKey: miniAppKeys.scopes,
    queryFn: async () => (await client().listMiniAppScopes({})).scopes,
    staleTime: 10 * 60_000,
  }),
};

export { dev };
