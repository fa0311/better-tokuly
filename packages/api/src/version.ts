import { API_MAJOR, API_VERSION } from "./gen/version.js";

export { API_MAJOR, API_VERSION };

/**
 * Says the version of the API a client was built for with each of its calls, and the server's in
 * every answer (`docs/develop/proto.md`, "The API's version").
 */
export const API_VERSION_HEADER = "tokuly-api-version";

/** Which side has to be updated before the two can talk. */
export type VersionMismatch = "CLIENT_OUTDATED" | "SERVER_OUTDATED";

/** The mismatch a refusal's reason names, if it is one: an RPC's, or a realtime error's. */
export function versionMismatch(reason: string | undefined): VersionMismatch | undefined {
  return reason === "CLIENT_OUTDATED" || reason === "SERVER_OUTDATED" ? reason : undefined;
}
