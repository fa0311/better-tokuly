import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type Api, create, identity, social } from "@tokuly/api";
import {
  type SettingsChange,
  type SettingsGroup,
  settingsRequest,
  withSettingsChange,
} from "@tokuly/core/settings";
import { toast } from "#/components/toast";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

const accountService = (from: Api) => from.service(identity.AccountService);

export const settingsKeys = {
  settings: ["identity", "settings"] as const,
  blocked: ["social", "blocked"] as const,
};

/** Users the caller blocked, most recent first. */
export function useBlockedUsers() {
  return useInfiniteQuery({
    queryKey: settingsKeys.blocked,
    queryFn: ({ pageParam, signal }) =>
      api()
        .service(social.FriendService)
        .listBlockedUsers({ page: { limit: 30, cursor: pageParam } }, { signal }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
}

/**
 * Lifts a block and drops the row at once; friendship is not restored. The
 * write is the account's that is signed in now: once another took over, its
 * answer (or refusal) is not shown, and that account's cache is not touched
 * (`false`).
 */
export async function unblockUser(query: QueryClient, userId: string): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  try {
    await account.api.service(social.FriendService).unblockUser({ userId });
  } catch (error) {
    if (isActive(account)) throw error;
    return false;
  }
  if (!isActive(account)) return false;
  query.setQueryData<InfiniteData<social.ListBlockedUsersResponse>>(settingsKeys.blocked, (data) =>
    data
      ? {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            users: page.users.filter((blocked) => blocked.id !== userId),
          })),
        }
      : data,
  );
  await query.invalidateQueries({ queryKey: ["social"] });
  return true;
}

/** The account's privacy and appearance settings. */
export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.settings,
    queryFn: async () =>
      (await accountService(api()).getSettings({})).settings ?? create(identity.SettingsSchema),
    staleTime: 5 * 60_000,
  });
}

/**
 * Saves run one after another: two changes of one setting sent at once could otherwise land in
 * the wrong order.
 */
let saving: Promise<void> = Promise.resolve();

/** An account's changes on their way: what the server is known to have, and what is laid over it. */
interface Unsaved {
  known: identity.Settings;
  changes: ((settings: identity.Settings) => identity.Settings)[];
}
const unsavedOf = new WeakMap<QueryClient, Unsaved>();

/**
 * Changes settings of one group. Only these are sent: what is on screen may be old (kept from the
 * last start, changed since on the web). The screen shows the new value at once; if the server
 * refuses it, the screen is back to what the server is known to have (with the changes still on
 * their way) and the reason is said.
 * The save speaks as the account that made the change, even when it waits behind another one
 * past a switch (`query` is that account's cache); once that account is no longer the active
 * one, its answer is not shown.
 */
export function changeSettings<G extends SettingsGroup>(
  query: QueryClient,
  group: G,
  change: SettingsChange<G>,
): void {
  const read = () => query.getQueryData<identity.Settings>(settingsKeys.settings);
  const account = currentAccount();
  if (!account || !read()?.[group]) return;
  // A read on its way began before this change and would put the old value back on screen.
  void query.cancelQueries({ queryKey: settingsKeys.settings });
  const shown = read();
  if (!shown) return;

  const apply = (settings: identity.Settings) => withSettingsChange(settings, group, change);
  const unsaved = unsavedOf.get(query) ?? { known: shown, changes: [] };
  unsavedOf.set(query, unsaved);
  if (unsaved.changes.length === 0) unsaved.known = shown;
  unsaved.changes.push(apply);
  const show = () =>
    query.setQueryData<identity.Settings>(
      settingsKeys.settings,
      unsaved.changes.reduce((settings, change) => change(settings), unsaved.known),
    );
  const settled = () => {
    unsaved.changes = unsaved.changes.filter((change) => change !== apply);
  };
  show();

  saving = saving.then(async () => {
    try {
      const response = await accountService(account.api).updateSettings(
        settingsRequest(group, change),
      );
      unsaved.known = response.settings ?? apply(unsaved.known);
      settled();
      if (!isActive(account)) return;
      // A read that began before the save would answer after it with the old value.
      void query.cancelQueries({ queryKey: settingsKeys.settings });
      show();
    } catch (error) {
      settled();
      if (!isActive(account)) return;
      toast.error(errorMessage(error, { namespace: "settings" }));
      // At once, and not only by the re-read: without a connection that one fails too, and the
      // screen must not go on showing what was never saved.
      show();
      if (unsaved.changes.length === 0)
        void query.invalidateQueries({ queryKey: settingsKeys.settings });
    }
  });
}

/** `changeSettings` bound to the account's query client. */
export function useChangeSettings() {
  const query = useQueryClient();
  return <G extends SettingsGroup>(group: G, change: SettingsChange<G>) =>
    changeSettings(query, group, change);
}

/**
 * Two-step verification was just turned on or off as `account`: its screens
 * get the fresh `Me`. When that cannot be read (the change went through, the
 * next request did not), the `Me` they have is kept with what is known to
 * have changed, so the screen never offers what was just done once more.
 */
export async function adoptTotp(account: Account, enabled: boolean): Promise<void> {
  const fresh = await accountService(account.api)
    .getMe({})
    .catch(() => null);
  if (!isActive(account)) return;
  const { state } = useSessionStore.getState();
  if (fresh?.me) account.api.session.updateMe(fresh.me);
  else if (state.status === "signedIn")
    account.api.session.updateMe({ ...state.me, totpEnabled: enabled });
}

/**
 * Puts the account the server answered with into the session, while that
 * account is still the active one; `false` once another took over.
 */
export function adoptMe(account: Account, me: identity.Me | undefined): boolean {
  if (!isActive(account)) return false;
  if (me) account.api.session.updateMe(me);
  return true;
}

/** Reads the account again after a change that moved more than the answer carried (`false` once another took over). */
export async function refreshMe(account: Account): Promise<boolean> {
  const fresh = await accountService(account.api)
    .getMe({})
    .catch(() => null);
  return adoptMe(account, fresh?.me);
}
