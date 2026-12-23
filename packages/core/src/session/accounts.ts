import type { identity } from "@tokuly/api";
import type { ClientSource } from "../query";

const deviceAccounts = ["identity", "device-accounts"] as const;

/** Query keys of the accounts signed in on this device. */
export const accountKeys = {
  deviceAccounts,
  /** The same, asked who of them began a connection. */
  deviceAccountsFor: (connectionState: string) =>
    connectionState ? ([...deviceAccounts, connectionState] as const) : deviceAccounts,
};

/**
 * The accounts on this device (a main one, a 裏垢, a creator account). Each
 * keeps its own sign-in; how the app then starts over as another one (a page
 * load, a fresh navigation stack) is the app's.
 * `connectionState`: a connection another account began, which marks that account
 * (`beganConnection`) when it is one of these.
 */
export function deviceAccountsQuery(
  client: ClientSource<typeof identity.AuthService>,
  connectionState = "",
) {
  return {
    queryKey: accountKeys.deviceAccountsFor(connectionState),
    queryFn: () => client().listDeviceAccounts({ connectionState }),
  };
}

/** Whether another account may still be added on this device. */
export function canAddAccount(list: identity.ListDeviceAccountsResponse | undefined): boolean {
  return list ? list.accounts.length < list.limit : true;
}
