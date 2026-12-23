import type { QueryClient } from "@tanstack/query-core";
import { create, geo, toMillis } from "@tokuly/api";
import { journal, pushAfter, pushTo } from "../query";
import { mapKeys } from "./keys";

/**
 * SOS, the same in both apps: who has one running, how a push, an answer and
 * an ended one change that, and what a link to one opens. Sending (hold, count
 * down, send) is drawn by each app with the numbers here.
 */

/** How long the SOS button is held before the countdown starts. */
export const SOS_HOLD_MS = 1_200;
/** Seconds to change one's mind before the SOS goes out. */
export const SOS_COUNTDOWN_SECONDS = 5;
/**
 * The longest sending or ending one may take. A connection that died under it (a tunnel) neither
 * answers nor refuses, and the sender must be told so while they can still try again. Sending twice
 * is safe: the server answers with the one that runs.
 */
export const SOS_TIMEOUT_MS = 15_000;

/** What reading the running SOS needs of the safety service. */
export interface SosClient {
  getActiveSos(request: object, options?: { signal?: AbortSignal }): Promise<ActiveSos>;
}

/** The running SOS the viewer may see: their own, and those of friends who alerted them. */
export type ActiveSos = geo.GetActiveSosResponse;

/**
 * The oldest first: one that starts while others run comes after them, and
 * nothing already shown changes its place.
 */
function active(mine: geo.Sos | undefined, friends: readonly geo.Sos[]): ActiveSos {
  return create(geo.GetActiveSosResponseSchema, {
    mine,
    friends: [...friends].sort(
      (a, b) => toMillis(a.startedAt) - toMillis(b.startedAt) || a.id.localeCompare(b.id),
    ),
  });
}

async function readActiveSos(client: SosClient, signal?: AbortSignal): Promise<ActiveSos> {
  const { mine, friends } = await client.getActiveSos({}, { signal });
  return active(mine, friends);
}

/** The query both apps read the running SOS with; pushes reach it through `sosTold`. */
export const activeSosQuery = (client: () => SosClient) => ({
  queryKey: mapKeys.sos,
  queryFn: ({ signal }: { signal: AbortSignal }) => readActiveSos(client(), signal),
  staleTime: 60_000,
  persister: journal,
});

/** The running ones once `sos` is as told: there while it runs, gone once it is over. */
export function withSos(current: ActiveSos, sos: geo.Sos, viewerId: string | undefined): ActiveSos {
  const rest = withoutSos(current, sos.id);
  if (sos.resolvedAt) return rest;
  if (sos.user?.id === viewerId) return active(sos, rest.friends);
  return active(rest.mine, [...rest.friends, sos]);
}

function withoutSos(current: ActiveSos, sosId: string): ActiveSos {
  return active(
    current.mine?.id === sosId ? undefined : current.mine,
    current.friends.filter((sos) => sos.id !== sosId),
  );
}

/**
 * The server told of an SOS (a push, the answer to sending one): it shows, or
 * goes, now and from what was told. It does not wait for a second request, which
 * may fail, and shows even when none has been answered yet.
 */
export function sosTold(
  queryClient: QueryClient,
  sos: geo.Sos,
  viewerId: string | undefined,
): void {
  pushTo<ActiveSos>(queryClient, mapKeys.sos, (current) => withSos(current, sos, viewerId));
  if (!queryClient.getQueryData(mapKeys.sos))
    queryClient.setQueryData(mapKeys.sos, withSos(active(undefined, []), sos, viewerId));
  void queryClient.invalidateQueries({ queryKey: mapKeys.sos });
}

/** The viewer ended their own SOS and the server said so. */
export function sosEnded(queryClient: QueryClient, sosId: string): void {
  pushTo<ActiveSos>(queryClient, mapKeys.sos, (current) => withoutSos(current, sosId));
  void queryClient.invalidateQueries({ queryKey: mapKeys.sos });
}

/** The friends whose pin says SOS and nothing else. */
export function sosUserIds(running: ActiveSos | undefined): ReadonlySet<string> {
  return new Set((running?.friends ?? []).flatMap((sos) => (sos.user ? [sos.user.id] : [])));
}

/**
 * The SOS a link names (`/map?sos=<id>`), as the server answers when it is
 * opened; `null` when it is over or not this account's to see, which are not
 * told apart. Without an answer, one the app already shows is still found;
 * otherwise the failure is thrown.
 */
export async function findSos(
  queryClient: QueryClient,
  client: () => SosClient,
  sosId: string,
): Promise<geo.Sos | null> {
  const among = (running: ActiveSos | undefined) =>
    [running?.mine, ...(running?.friends ?? [])].find((sos) => sos?.id === sosId) ?? null;
  try {
    // A request of its own: the query's may be cancelled by a reread at any moment (a connection that comes up).
    let answer: ActiveSos | undefined;
    await pushAfter<ActiveSos>(queryClient, mapKeys.sos, async () => {
      const running = await readActiveSos(client());
      answer = running;
      return () => running;
    });
    return among(answer);
  } catch (error) {
    const shown = among(queryClient.getQueryData<ActiveSos>(mapKeys.sos));
    if (shown) return shown;
    throw error;
  }
}
