import { useQuery } from "@tanstack/react-query";
import { accountKeys } from "@tokuly/core/session";
import { authClient } from "#/lib/api";
import { withParkedTokens } from "./parked";
import { sweepAccounts } from "./sweep";
import { forgetEnded, parkedTokens } from "./vault";

/**
 * The accounts on this device, the active one first. A native client hands
 * in the refresh tokens of its parked accounts; the ones the server no
 * longer knows (signed out elsewhere, a password change) are forgotten here,
 * with what the device kept of them.
 * `connectionState`: as in `deviceAccountsQuery` (`@tokuly/core/session`).
 */
export function useDeviceAccounts(connectionState = "") {
  return useQuery({
    queryKey: accountKeys.deviceAccountsFor(connectionState),
    queryFn: async () => {
      const tokens = await parkedTokens();
      const response = await authClient().listDeviceAccounts({
        refreshTokens: Object.values(tokens),
        connectionState,
      });
      const known = new Set(response.accounts.map((account) => account.sessionId));
      if (await withParkedTokens(() => forgetEnded(tokens, known))) await sweepAccounts();
      return response;
    },
  });
}
