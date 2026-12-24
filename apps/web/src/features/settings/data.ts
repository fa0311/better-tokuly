import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { create, identity, social } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import { birthdateKey } from "@tokuly/core/session";
import {
  type SettingsChange,
  type SettingsGroup,
  savedSettings,
  settingsRequest,
  UnsavedSettings,
} from "@tokuly/core/settings";
import { useEffect } from "react";
import { toast } from "sonner";
import { accountClient, api, authClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useHold } from "#/lib/hold";
import { AUTH_CAPABILITIES_KEY } from "#/lib/sign-in-answers";
import { useGuest } from "#/stores/session";

export const friendClient = () => api().service(social.FriendService);

/** Query keys of everything the settings screens read. */
export const keys = {
  settings: ["identity", "settings"] as const,
  birthdate: birthdateKey,
  sessions: ["identity", "sessions"] as const,
  passkeys: ["identity", "passkeys"] as const,
  securityEvents: ["identity", "security-events"] as const,
  connections: ["identity", "connections"] as const,
  blocked: ["social", "blocked"] as const,
  /** Shared with the profile screen, so an edit shows there at once. */
  profile: profileKeys.profile,
};

/** Everything cached here that belongs to the signed-in account alone (the profile is public). */
export const PRIVATE_KEYS = [
  keys.settings,
  keys.birthdate,
  keys.sessions,
  keys.passkeys,
  keys.securityEvents,
  keys.connections,
  keys.blocked,
];

/** What the server offers someone signing in; the forms that ask show once it has said so. */
export function useAuthCapabilities() {
  const capabilities = useQuery({
    queryKey: AUTH_CAPABILITIES_KEY,
    queryFn: () => authClient().getAuthCapabilities({}),
    staleTime: Number.POSITIVE_INFINITY,
  });
  useHold(capabilities);
  return capabilities;
}

/**
 * Whether this server has passkeys: one reached by an IP address has none
 * (WebAuthn needs a domain name). `false` until the server has said so, so a
 * passkey button never shows on a server where it cannot work.
 */
export function usePasskeysAvailable(): boolean {
  const { data } = useAuthCapabilities();
  return data?.capabilities?.passkeysAvailable ?? false;
}

/**
 * Who may sign up on this server; `REGISTRATION_UNSPECIFIED` until it has
 * said so (when it does not, the sign-up form shows as for an open server,
 * and the server refuses what it does not take).
 */
export function useRegistration(): identity.Registration {
  const { data } = useAuthCapabilities();
  return data?.capabilities?.registration ?? identity.Registration.UNSPECIFIED;
}

/**
 * Whether someone without an account may open public pages on this server;
 * `undefined` until it has said so.
 */
export function useGuestViewing(): boolean | undefined {
  const { data, isError } = useAuthCapabilities();
  // A server that does not answer shows the sign-in form, as before.
  return isError ? false : data?.capabilities?.guestViewing;
}

/** The account's privacy and appearance settings; someone without an account has none. */
export function useSettings() {
  const guest = useGuest();
  return useQuery({
    enabled: !guest,
    queryKey: keys.settings,
    queryFn: async () =>
      (await accountClient().getSettings({})).settings ?? create(identity.SettingsSchema),
    staleTime: 5 * 60_000,
  });
}

/**
 * Saves run one after another: two changes of one setting sent at once could
 * otherwise land in the wrong order.
 */
let saving: Promise<void> = Promise.resolve();
/** The changes on their way, and the session that made them. */
let current: { session: string; unsaved: UnsavedSettings } | undefined;

/** The session this page speaks as; `undefined` while nobody is signed in. */
function activeSession(): string | undefined {
  const { state } = api().session;
  return state.status === "signedIn" ? state.sessionId : undefined;
}

/**
 * Changes settings of one group. Only these are sent: what is cached here may
 * be older than what another device stored. The screen shows the new value at
 * once; if the server refuses it, the change is rolled back to what the server
 * has and the reason is shown. Resolves to whether the server took it
 * (false also when the settings are not loaded yet and nothing was sent).
 * A change is its session's: one still waiting when that signs out is dropped,
 * and an answer that comes after it is not shown to whoever signed in since.
 */
export function changeSettings<G extends SettingsGroup>(
  queryClient: QueryClient,
  group: G,
  change: SettingsChange<G>,
): Promise<boolean> {
  const session = activeSession();
  // A read already on its way (a refetch on focus) began before this change and would answer
  // with the value from before it, over the one shown now. Cancelled here, at once.
  void queryClient.cancelQueries({ queryKey: keys.settings });
  const shown = queryClient.getQueryData<identity.Settings>(keys.settings);
  if (!session || !shown?.[group]) return Promise.resolve(false);

  if (current?.session !== session) current = { session, unsaved: new UnsavedSettings() };
  const { unsaved } = current;
  const layer = unsaved.add(shown, group, change);
  const show = () => queryClient.setQueryData(keys.settings, unsaved.shown);
  show();

  const saved = saving.then(async () => {
    if (activeSession() !== session) return false;
    try {
      const response = await accountClient().updateSettings(settingsRequest(group, change));
      unsaved.saved(layer, savedSettings(response, group, change));
      if (activeSession() !== session) return true;
      // A read that began before the save would answer after it with the old value.
      void queryClient.cancelQueries({ queryKey: keys.settings });
      show();
      return true;
    } catch (error) {
      unsaved.refused(layer);
      if (activeSession() !== session) return false;
      toast.error(errorMessage(error, { namespace: "settings" }));
      // At once, and not only by the re-read: without a connection that one fails too.
      show();
      if (unsaved.settled) await queryClient.invalidateQueries({ queryKey: keys.settings });
      return false;
    }
  });
  saving = saved.then(() => undefined);
  return saved;
}

/** `changeSettings` bound to the app's query client. */
export function useChangeSettings() {
  const queryClient = useQueryClient();
  return <G extends SettingsGroup>(group: G, change: SettingsChange<G>) =>
    changeSettings(queryClient, group, change);
}

/** Puts a fresh copy of the account into the session, so every screen shows it. */
export function adoptMe(me: identity.Me | undefined): void {
  if (me) api().session.updateMe(me);
}

/** Re-reads the account (verification state, passkey count, ...) from the server. */
export async function refreshMe(): Promise<void> {
  adoptMe((await accountClient().getMe({})).me);
}

/**
 * Keeps the account fresh while a screen that shows its state is open: read
 * again when the screen opens and whenever the tab comes back to the front
 * (the email may have been verified in another tab meanwhile).
 */
export function useFreshMe(): void {
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") void refreshMe().catch(() => {});
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);
}
