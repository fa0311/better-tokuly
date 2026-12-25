/**
 * A page's access to Tokuly's API: OAuth 2.0 authorization code with PKCE
 * (RFC 6749, RFC 7636), the code coming over the bridge instead of a redirect.
 *
 * The page is a public client: it proves only that it made the challenge, and
 * gets no refresh token. When its token runs out it asks the bridge for
 * another code, which takes no sheet while the person still allows the scopes.
 */
import type { DescService } from "@bufbuild/protobuf";
import { type Client, createClient, type Interceptor } from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-web";
import { isStaleToken } from "@tokuly/api/errors";
import { API_VERSION, API_VERSION_HEADER } from "@tokuly/api/version";
import * as oauth from "oauth4webapi";
import { BridgeError } from "./errors.ts";
import type { Launch } from "./protocol.ts";

/** A token is replaced this long before it runs out, so none does on its way. */
const RENEW_BEFORE_MS = 30_000;

export interface Session {
  /** A typed client of a service of the API: `session.client(ChatService)`. */
  client<T extends DescService>(service: T): Client<T>;
  /**
   * `fetch` with the token, for what has no typed client. `path` starts with `/` and is under
   * `launch.api.baseUrl`; anything else is refused, so that the token never leaves for another site.
   */
  fetch(path: string, init?: RequestInit): Promise<Response>;
  /** The token itself, fresh for the next half minute at least. */
  accessToken(): Promise<string>;
}

interface Token {
  value: string;
  /** By this device's clock. */
  renewAt: number;
}

/** Authorises `scopes` and resolves once there is a token for them. */
export async function openSession(
  { clientId, api }: Launch,
  scopes: string[],
  authorizeCode: (scopes: string[], codeChallenge: string) => Promise<string>,
): Promise<Session> {
  const authorize = async (): Promise<Token> => {
    const verifier = oauth.generateRandomCodeVerifier();
    const code = await authorizeCode(scopes, await oauth.calculatePKCECodeChallenge(verifier));
    return redeem(api.baseUrl, clientId, code, verifier);
  };
  let token = await authorize();
  let renewing: Promise<Token> | undefined;
  /** One renewal at a time, whatever number of calls found the token old. */
  const renew = () => {
    renewing ??= authorize()
      .then((next) => {
        token = next;
        return next;
      })
      .finally(() => {
        renewing = undefined;
      });
    return renewing;
  };
  const accessToken = async () => (Date.now() < token.renewAt ? token : await renew()).value;

  const authenticate: Interceptor = (next) => async (request) => {
    request.header.set(API_VERSION_HEADER, API_VERSION);
    const used = await accessToken();
    request.header.set("authorization", `Bearer ${used}`);
    try {
      return await next(request);
    } catch (error) {
      // A stream cannot be sent again; a token withdrawn meanwhile leads to the question again.
      if (request.stream || !isStaleToken(error)) throw error;
      const fresh = token.value === used ? (await renew()).value : token.value;
      request.header.set("authorization", `Bearer ${fresh}`);
      return next(request);
    }
  };
  const transport = createConnectTransport({
    baseUrl: api.baseUrl,
    // No cookie goes along: the token alone says who calls.
    fetch: (input, init) => fetch(input, { ...init, credentials: "omit" }),
    interceptors: [authenticate],
  });

  return {
    client: (service) => createClient(service, transport),
    accessToken,
    fetch: async (path, init) => {
      const url = new URL(`${api.baseUrl}${path}`).href;
      if (!path.startsWith("/") || !url.startsWith(`${api.baseUrl}/`))
        throw new TypeError(`session.fetch takes a path under ${api.baseUrl}, not ${path}`);
      const headers = new Headers(init?.headers);
      headers.set("authorization", `Bearer ${await accessToken()}`);
      headers.set(API_VERSION_HEADER, API_VERSION);
      return fetch(url, { ...init, headers, credentials: "omit" });
    },
  };
}

async function redeem(
  baseUrl: string,
  clientId: string,
  code: string,
  verifier: string,
): Promise<Token> {
  const server: oauth.AuthorizationServer = {
    issuer: baseUrl,
    token_endpoint: `${baseUrl}/oauth/token`,
  };
  const client: oauth.Client = { client_id: clientId };
  const asked = Date.now();
  // The code came over the bridge, so there is no redirect whose address would be repeated here.
  const response = await oauth.genericTokenEndpointRequest(
    server,
    client,
    oauth.None(),
    "authorization_code",
    { code, code_verifier: verifier },
    // A Tokuly on the developer's own machine is plain http.
    { [oauth.allowInsecureRequests]: baseUrl.startsWith("http:") },
  );
  try {
    const answer = await oauth.processGenericTokenEndpointResponse(server, client, response);
    return {
      value: answer.access_token,
      renewAt: asked + (answer.expires_in ?? 0) * 1000 - RENEW_BEFORE_MS,
    };
  } catch (error) {
    throw new BridgeError("TOKEN_REFUSED", refusal(error));
  }
}

function refusal(error: unknown): string {
  // RFC 6749 section 5.2: a client with a secret answers 401, or 400 with the same error.
  const name =
    error instanceof oauth.ResponseBodyError
      ? error.error
      : error instanceof oauth.WWWAuthenticateChallengeError
        ? "invalid_client"
        : "";
  if (name === "invalid_client")
    return "this application has a client secret: call authorizeCode and redeem the code on your server";
  const why = error instanceof oauth.ResponseBodyError ? error.error_description : undefined;
  return why ?? (name || String(error));
}
