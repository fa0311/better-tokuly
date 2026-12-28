import { useQuery } from "@tanstack/react-query";
import { BUILT_FOR_THIS_SERVER } from "#/lib/config";
import { osKind, platform } from "#/platform/device";
import { usesPasskeys } from "#/platform/passkeys";
import { authCapabilitiesQuery } from "./auth-capabilities";

/**
 * Where this server's passkeys can be made and used from this phone: in the `app`, only in the
 * `browser` (the phone would not let this app near them), or `none` (a server without them).
 * `unread`: the server could not be asked. Undefined while it is being asked.
 */
export function usePasskeysHere(): "app" | "browser" | "none" | "unread" | undefined {
  const read = useQuery(authCapabilitiesQuery);
  const build = useQuery({
    queryKey: ["identity", "uses-passkeys"],
    queryFn: usesPasskeys,
    staleTime: Number.POSITIVE_INFINITY,
    networkMode: "always",
  });
  const capabilities = read.data?.capabilities;
  if (read.isLoading || build.isLoading) return undefined;
  if (!capabilities) return "unread";
  if (!capabilities.passkeysAvailable) return "none";
  const named = capabilities.passkeyAppPlatforms.includes(platform);
  // iOS fixes the servers whose passkeys an app may use when the app is built.
  const provable = osKind === "android" || BUILT_FOR_THIS_SERVER;
  return build.data && named && provable ? "app" : "browser";
}
