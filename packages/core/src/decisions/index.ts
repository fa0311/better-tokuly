import type { InfiniteData } from "@tanstack/query-core";
import { type admin, ConnectError, identity, type Timestamp, toDate } from "@tokuly/api";
import { formatDate } from "../format";
import type { ClientSource } from "../query";
import type { Deletion } from "../settings/deletion";
import { decisionKeys } from "./keys";
import { isSuspension } from "./model";

export { decisionKeys } from "./keys";
export {
  type ContentReturnKey,
  contentReturnKey,
  type DecisionState,
  decisionState,
  decisionTitleKey,
  isSuspension,
  waitsForCheck,
} from "./model";

type Decisions = ClientSource<typeof admin.DecisionService>;

/**
 * The suspended account of a refused sign-in (`ACCOUNT_BANNED`), with what it may still do: its `appealToken` opens the
 * decisions about it, the appeal and its deletion, for an hour. `undefined` for any other error. Kept in memory only.
 */
export function suspendedAccountOf(error: unknown): identity.AccountSuspended | undefined {
  if (!(error instanceof ConnectError)) return undefined;
  const account = error.findDetails(identity.AccountSuspendedSchema)[0];
  return account?.appealToken ? account : undefined;
}

/** Query options of the decisions about the viewer; `appealToken` instead of a session. */
export const decisionQueries = {
  list: (client: Decisions, appealToken = "") => ({
    queryKey: decisionKeys.list(appealToken),
    queryFn: ({ pageParam }: { pageParam: string }) =>
      client().listMyDecisions({ appealToken, page: { cursor: pageParam, limit: 20 } }),
    initialPageParam: "",
    getNextPageParam: (last: admin.ListMyDecisionsResponse) => last.page?.nextCursor || undefined,
  }),
  one: (client: Decisions, id: string) => ({
    queryKey: decisionKeys.one(id),
    queryFn: async () => (await client().getMyDecision({ decisionId: id })).decision!,
  }),
};

/** A list as last read, with `decision` in the place of its older version. */
export const withDecision =
  (decision: admin.Decision) =>
  (
    list: InfiniteData<admin.ListMyDecisionsResponse, string> | undefined,
  ): InfiniteData<admin.ListMyDecisionsResponse, string> | undefined =>
    list && {
      ...list,
      pages: list.pages.map((page) => ({
        ...page,
        decisions: page.decisions.map((other) => (other.id === decision.id ? decision : other)),
      })),
    };

/**
 * A date of a decision with its time, on the device's clock: a suspended account reads this without a
 * session, and so without a time zone of its own.
 */
export const decisionMoment = (language: string, at: Timestamp | undefined): string =>
  formatDate(language, toDate(at), "dateTime") ?? "";

/**
 * What the page of a suspended account has open among the decisions about it, and the rest: the one that was chosen,
 * else the suspension in force.
 */
export function openDecision(decisions: readonly admin.Decision[], chosen: string | undefined) {
  const open =
    decisions.find((decision) => decision.id === chosen) ??
    decisions.find((decision) => isSuspension(decision) && !decision.undone) ??
    decisions[0];
  return { open, others: decisions.filter((decision) => decision !== open) };
}

/** The deletion of a suspended account, with its token for a session; `scheduledAt` is the page's own to keep. */
export const suspendedDeletion = (
  client: ClientSource<typeof identity.AccountService>,
  { appealToken, handle, hasPassword }: identity.AccountSuspended,
  [scheduledAt, schedule]: readonly [Timestamp | undefined, (at: Timestamp | undefined) => void],
  word: Deletion["word"],
): Deletion => ({
  handle,
  hasPassword,
  scheduledAt,
  word,
  errors: "decisions",
  ask: async (given) => {
    schedule(
      (await client().requestAccountDeletion({ ...given, appealToken })).deletionScheduledAt,
    );
    return true;
  },
  keep: async () => {
    await client().cancelAccountDeletion({ appealToken });
    schedule(undefined);
    return true;
  },
});
