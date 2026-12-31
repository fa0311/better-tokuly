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
  /** Those of them with commands; under `mine`, so that a change of the list reaches it. */
  commands: ["miniapps", "mine", "commands"] as const,
  /** A payment on Tokuly's page for it. */
  payment: (id: string) => ["miniapps", "payment", id] as const,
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
  /**
   * The caller's own that have commands, last opened first: all of them, since what is typed is either a
   * command or a message. Without a connection it fails at once, and what is typed is a message.
   */
  commands: (client: MiniApps) => ({
    queryKey: miniAppKeys.commands,
    queryFn: async () => {
      const own: dev.MiniApp[] = [];
      let cursor = "";
      do {
        const { miniApps, page } = await client().listMyMiniApps({ page: { limit: 30, cursor } });
        own.push(...miniApps.filter((miniApp) => miniApp.commands.length > 0));
        cursor = page?.nextCursor ?? "";
      } while (cursor);
      return own;
    },
    networkMode: "always" as const,
    staleTime: 60_000,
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

/** A payment as its page shows it. Of this visit alone: it changes with the answer, and elsewhere. */
export const paymentQuery = (client: ClientSource<typeof dev.AppPaymentService>, id: string) => ({
  queryKey: miniAppKeys.payment(id),
  queryFn: () => client().getAppPayment({ id }),
  retry: false,
  gcTime: 0,
  staleTime: Number.POSITIVE_INFINITY,
});

export { dev };
