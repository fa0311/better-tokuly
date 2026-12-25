import { QueryClientContext } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import {
  type ChannelLike,
  type Identity,
  type IdentityProps,
  identityOf,
  type PersonLike,
  shownOf,
} from "@tokuly/core/identity";
import {
  HeldReader,
  holdDrawn,
  type Kind,
  type Newest,
  newestOf,
  watchHeld,
} from "@tokuly/core/identity/held";
import { useCallback, useContext, useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import i18n from "#/lib/i18n";

/**
 * Who is on screen, as they are now: a row carries the account or the channel as it was when its
 * answer was made, and these answer with the newest copy any answer brought since
 * (`@tokuly/core/identity/held`). Whatever draws or names somebody asks here, so one person is never
 * shown under two names; the same file is in the other app.
 */

function useNewestCopy<T extends PersonLike | ChannelLike>(
  kind: Kind,
  given: T | null | undefined,
): T | null | undefined {
  const queryClient = useContext(QueryClientContext);
  const id = given?.version ? given.id : undefined;
  const subscribe = useCallback(
    (changed: () => void) =>
      queryClient && id ? watchHeld(queryClient, kind, id, changed) : () => {},
    [queryClient, kind, id],
  );
  const newest = useSyncExternalStore(
    subscribe,
    () => newestOf(queryClient, kind, given),
    () => given,
  );
  // Before it is painted: whoever else is drawn from an older copy follows in the same frame.
  useLayoutEffect(() => {
    if (queryClient && given) holdDrawn(queryClient, kind, given);
  }, [queryClient, kind, given]);
  return newest;
}

/** The newest copy of an account, for a screen that reads several things of it. */
export const useHeldAccount = <T extends common.UserSummary | undefined>(given: T): T =>
  useNewestCopy("user", given) as T;

/** The newest copy of a channel, for a screen that reads several things of it. */
export const useHeldChannel = <T extends common.ChannelSummary | undefined>(given: T): T =>
  useNewestCopy("channel", given) as T;

/** What to draw of a person, a channel or an author, as they are now. */
export function useIdentity(who: IdentityProps): Identity | undefined {
  const shown = shownOf(who);
  const newest = useNewestCopy(shown?.kind ?? "user", shown?.summary);
  if (!shown || !newest) return undefined;
  return identityOf(shown.kind === "channel" ? { channel: newest } : { user: newest });
}

/** For a component that hands people on to a rule: who each of them is now. */
export function useNewest(): Newest {
  const queryClient = useContext(QueryClientContext);
  const reader = useMemo(() => new HeldReader(queryClient), [queryClient]);
  const newest = useSyncExternalStore(reader.subscribe, reader.current, reader.current);
  useLayoutEffect(reader.settle);
  return newest;
}

function named(identity: Identity | undefined): string {
  if (!identity) return "";
  return identity.deleted ? i18n.t("identity.deleted", { ns: "common" }) : identity.name;
}

/** Somebody's name as plain text (`useNameOf`), for a function that is given it. */
export type NameOf = (who: IdentityProps | undefined) => string;

/**
 * The name in the copy given, for words said once, out of the answer or the event that brought it (a
 * toast). What stays on screen, or is said later, takes `useNameOf`.
 */
export const nameAsGiven: NameOf = (who) => named(who && identityOf(who));

/**
 * The name as plain text, for where a component cannot go: a sentence, a label, a toast. A deleted
 * account is named as one. On screen, a name is `UserName`. The component is drawn again when
 * somebody it named has another name.
 */
export function useNameOf(): NameOf {
  const newest = useNewest();
  return useCallback((who) => named(who && identityOf(newest(who))), [newest]);
}

/**
 * `@handle` as plain text, for where a component cannot go (a subtitle string, a label); empty for a
 * deleted account or one without a handle. On screen in a row, the handle is `UserHandle`.
 */
export function useHandleOf(): NameOf {
  const newest = useNewest();
  return useCallback(
    (who) => {
      const identity = who && identityOf(newest(who));
      return identity && !identity.deleted && identity.handle ? `@${identity.handle}` : "";
    },
    [newest],
  );
}
