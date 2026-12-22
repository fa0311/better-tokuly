import {
  type InfiniteData,
  type QueryClient,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type Api, create, identity, social } from "@tokuly/api";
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

type Group = "privacy" | "appearance";
type GroupValue<G extends Group> = G extends "privacy"
  ? identity.PrivacySettings
  : identity.AppearanceSettings;

/** Saves run one after another, so that each starts from what the one before it stored. */
let saving: Promise<void> = Promise.resolve();
let unsaved = 0;

/**
 * Changes fields of one settings group. The screen shows the new value at once; if the server
 * refuses it, the old one is back and the reason is said. The server replaces a group as
 * a whole, and what is on screen may be old (kept from the last start, changed since on the
 * web): the fields that did not change are therefore read from the server right before the save.
 * The save speaks as the account that made the change, even when it waits behind another one
 * past a switch (`query` is that account's cache); once that account is no longer the active
 * one, its answer is not shown.
 */
export function changeSettings<G extends Group>(
  query: QueryClient,
  group: G,
  patch: Partial<GroupValue<G>>,
): void {
  const account = currentAccount();
  // A read on its way began before this change and would put the old value back on screen.
  void query.cancelQueries({ queryKey: settingsKeys.settings });
  const current = query.getQueryData<identity.Settings>(settingsKeys.settings);
  const before = current?.[group] as GroupValue<G> | undefined;
  if (!account || !current || !before) return;
  query.setQueryData<identity.Settings>(settingsKeys.settings, {
    ...current,
    [group]: { ...before, ...patch },
  });

  unsaved += 1;
  saving = saving.then(async () => {
    try {
      const service = accountService(account.api);
      const stored = (await service.getSettings({})).settings?.[group];
      const response = await service.updateSettings({ [group]: { ...stored, ...patch } });
      unsaved -= 1;
      // While later changes are still queued the screen is ahead of this response.
      if (unsaved === 0 && response.settings && isActive(account))
        query.setQueryData(settingsKeys.settings, response.settings);
    } catch (error) {
      unsaved -= 1;
      if (!isActive(account)) return;
      toast.error(errorMessage(error, { namespace: "settings" }));
      // Back to what was there, unless changed again since: without a connection the re-read
      // below fails too, and the screen must not go on showing what was never saved.
      query.setQueryData<identity.Settings>(settingsKeys.settings, (shown) => {
        const now = shown?.[group] as GroupValue<G> | undefined;
        if (!shown || !now) return shown;
        const undone = { ...now };
        for (const field of Object.keys(patch) as (keyof GroupValue<G>)[])
          if (now[field] === patch[field]) undone[field] = before[field];
        return { ...shown, [group]: undone };
      });
      await query.invalidateQueries({ queryKey: settingsKeys.settings });
    }
  });
}

/** `changeSettings` bound to the account's query client. */
export function useChangeSettings() {
  const query = useQueryClient();
  return <G extends Group>(group: G, patch: Partial<GroupValue<G>>) =>
    changeSettings(query, group, patch);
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
