import { useMediaQuery } from "#/lib/media-query";
import { useMe } from "#/stores/session";

/** Room for a list and its detail side by side. */
export const useIsWide = () => useMediaQuery("(min-width: 1024px)");

/**
 * What the signed-in account may do with other people's wallets. The API
 * decides for real: payout review and lookups need `moderator`, balance
 * adjustments and the coin shop need `admin`.
 */
export function useWalletStaffAccess(): { moderator: boolean; admin: boolean } {
  const roles = useMe()?.roles ?? [];
  const admin = roles.includes("admin");
  return { admin, moderator: admin || roles.includes("moderator") };
}
