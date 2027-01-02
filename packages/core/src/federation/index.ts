/**
 * Federation (the account on Misskey, Mastodon and other servers) logic every
 * app shares: query keys and options, why the switch is unavailable, what an
 * address looks like and where the caller stands with an account elsewhere.
 * The screens stay in each app.
 */

import type { InfiniteData } from "@tanstack/query-core";
import { answerLimitMs, federation } from "@tokuly/api";
import { followKeys } from "../friends/keys";
import { hostOf } from "../links/own";
import { type ClientSource, nextCursor } from "../query";
import { halfWidth } from "../text/half-width";

type Federation = ClientSource<typeof federation.FederationService>;

/** Query keys of federation. Everything starts with `["federation"]`. */
export const federationKeys = {
  all: ["federation"] as const,
  settings: ["federation", "settings"] as const,
  /** The caller's followers on other servers (infinite). */
  followers: ["federation", "followers"] as const,
  /** The accounts on other servers the caller follows (infinite). */
  following: ["federation", "following"] as const,
  /** The servers the caller hides (infinite). */
  hiddenServers: ["federation", "hidden-servers"] as const,
  /** The caller's other accounts, and where theirs moved to. */
  move: ["federation", "move"] as const,
  /** One account elsewhere, by address or actor URL. */
  account: (address: string) => ["federation", "account", address] as const,
};

/** Takes an answered request out of the loaded ones at once (they are read again behind it). */
export const dropFollowRequest = (
  data: InfiniteData<federation.ListRemoteFollowRequestsResponse> | undefined,
  requestId: string,
) =>
  data && {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      requests: page.requests.filter((request) => request.id !== requestId),
    })),
  };

/** Query options of federation. Each app adds `enabled` and its hooks around them. */
export const federationQueries = {
  settings: (client: Federation) => ({
    queryKey: federationKeys.settings,
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      client().getFederationSettings({}, { signal }),
  }),

  move: (client: Federation) => ({
    queryKey: federationKeys.move,
    queryFn: ({ signal }: { signal: AbortSignal }) => client().getMoveSettings({}, { signal }),
  }),

  /** Followers on other servers, newest first. */
  followers: (client: Federation) => ({
    queryKey: federationKeys.followers,
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listRemoteFollowers({ page: { cursor: pageParam, limit: 30 } }, { signal }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** Accounts on other servers that ask to follow the caller, newest first. */
  followRequests: (client: Federation) => ({
    queryKey: followKeys.remoteRequests,
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listRemoteFollowRequests({ page: { cursor: pageParam, limit: 30 } }, { signal }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** The accounts on other servers the caller follows, newest first. */
  following: (client: Federation) => ({
    queryKey: federationKeys.following,
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listRemoteFollowing({ page: { cursor: pageParam, limit: 30 } }, { signal }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** The servers the caller hides, most recently hidden first. */
  hiddenServers: (client: Federation) => ({
    queryKey: federationKeys.hiddenServers,
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listHiddenRemoteServers({ page: { cursor: pageParam, limit: 30 } }, { signal }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** An account elsewhere, looked up on its server (WebFinger). */
  account: (client: Federation, address: string) => ({
    queryKey: federationKeys.account(address),
    meta: { limitMs: answerLimitMs(federation.FederationService.method.lookUpRemoteAccount) },
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      client().lookUpRemoteAccount({ address }, { signal }),
    // Each lookup may ask another server: not again on every focus.
    staleTime: 60_000,
    retry: false,
  }),
};

/**
 * `@name@host` for what a person typed as an account elsewhere, `null` for any
 * other text. The first `@` is optional and the host is written in any
 * alphabet, in full width too; it comes back as the wire has it (`@yuki@xn--w8j2f.com`), the
 * spelling the server keeps and compares.
 */
function readAddress(text: string): string | null {
  const [, name, typed] =
    /^@?([A-Za-z0-9_.-]{1,64})@([^\s@/?#\\%]+)$/.exec(halfWidth(text.trim())) ?? [];
  const host = typed && hostOf(`https://${typed}`);
  return host ? `@${name}@${host}` : null;
}

/** Whether a text is an address of the fediverse: `@name@host` (the first `@` optional). */
export function isRemoteAddress(text: string): boolean {
  return readAddress(text) !== null;
}

/** An address as `@name@host`, whether it was typed with the first `@` or not. */
export function normalizeAddress(text: string): string {
  const trimmed = text.trim();
  return readAddress(trimmed) ?? (trimmed.startsWith("@") ? trimmed : `@${trimmed}`);
}

/** What a person typed for an account (`remoteAccountRule`), as the server takes it. */
export function typedAccount(text: string): string {
  const trimmed = text.trim();
  return isRemoteAddress(trimmed) ? normalizeAddress(trimmed) : trimmed;
}

/** The server of an address (`@name@host` → `host`); "" for anything else. */
export function hostOfAddress(address: string): string {
  return address.trim().replace(/^@/, "").split("@")[1] ?? "";
}

/** The `federation` strings key of a server policy. */
export function policyKey(
  policy: federation.InstancePolicy | undefined,
): "none" | "silence" | "limit" | "suspend" {
  switch (policy) {
    case federation.InstancePolicy.SILENCE:
      return "silence";
    case federation.InstancePolicy.LIMIT:
      return "limit";
    case federation.InstancePolicy.SUSPEND:
      return "suspend";
    default:
      return "none";
  }
}

/** The `federation` strings key of the follow button for this state. */
export function followStateText(
  state: federation.RemoteFollowState | undefined,
): "account.follow" | "account.pending" | "account.following" {
  switch (state) {
    case federation.RemoteFollowState.PENDING:
      return "account.pending";
    case federation.RemoteFollowState.FOLLOWING:
      return "account.following";
    default:
      return "account.follow";
  }
}

/** The `federation` strings key that says why the switch cannot be turned on, if it cannot. */
export function unavailableText(
  reason: federation.FederationUnavailableReason | undefined,
): "unavailable.server" | undefined {
  return reason === federation.FederationUnavailableReason.SERVER
    ? "unavailable.server"
    : undefined;
}
