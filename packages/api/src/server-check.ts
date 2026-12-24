import { createClient } from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-web";
import { errorReason } from "./errors.js";
import { AuthService } from "./gen/tokuly/identity/v1/identity_pb.js";
import {
  API_VERSION,
  API_VERSION_HEADER,
  type VersionMismatch,
  versionMismatch,
} from "./version.js";

/**
 * Whether `origin` is a Tokuly server, asked before an app saves it as the
 * server it talks to: the sign-in screen's own call (`GetAuthCapabilities`),
 * which needs no session and costs the server nothing. `unreachable` when no
 * answer came back (a wrong name, the server down, no network); `notTokuly`
 * when something answered, but not a Tokuly API; a `VersionMismatch` when it is one of another
 * version of the API than this build.
 */
export type ServerCheck = "ok" | "unreachable" | "notTokuly" | VersionMismatch;

export async function checkServer(
  origin: string,
  options: { fetch?: typeof globalThis.fetch; timeoutMs?: number } = {},
): Promise<ServerCheck> {
  const baseFetch = options.fetch ?? globalThis.fetch.bind(globalThis);
  let answered = false;
  const transport = createConnectTransport({
    baseUrl: `${origin}/api`,
    useBinaryFormat: true,
    interceptors: [
      (next) => (request) => {
        request.header.set(API_VERSION_HEADER, API_VERSION);
        return next(request);
      },
    ],
    fetch: async (input, init) => {
      const response = await baseFetch(input, { ...init, credentials: "omit" });
      answered = true;
      return response;
    },
  });
  try {
    await createClient(AuthService, transport).getAuthCapabilities(
      {},
      {
        timeoutMs: options.timeoutMs ?? 10_000,
        headers: { [API_VERSION_HEADER]: API_VERSION },
      },
    );
    return "ok";
  } catch (error) {
    const mismatch = versionMismatch(errorReason(error));
    if (mismatch) return mismatch;
    return answered ? "notTokuly" : "unreachable";
  }
}
