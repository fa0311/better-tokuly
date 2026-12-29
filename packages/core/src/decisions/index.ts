import type { InfiniteData } from "@tanstack/query-core";
import { type admin, ConnectError, identity, type Timestamp, toDate } from "@tokuly/api";
import { formatDate } from "../format";
import type { ClientSource } from "../query";
import { decisionKeys } from "./keys";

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
 * What a suspended account may still do with the answer to a refused sign-in
 * (`ACCOUNT_BANNED`): see the decisions about it and appeal, for an hour. `undefined` for any other
 * error. Kept in memory only.
 */
export function appealTokenOf(error: unknown): string | undefined {
  if (!(error instanceof ConnectError)) return undefined;
  return error.findDetails(identity.AccountSuspendedSchema)[0]?.appealToken || undefined;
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
