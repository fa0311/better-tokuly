import { fromJson } from "@bufbuild/protobuf";
import type { QueryClient } from "@tanstack/react-query";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest, getRequestIP } from "@tanstack/react-start/server";
import { API_VERSION, API_VERSION_HEADER, identity } from "@tokuly/api";
import { publicCard, serverApiUrl } from "#/lib/page-card";

/** What the server offers someone signing in (`useAuthCapabilities`). */
export const AUTH_CAPABILITIES_KEY = ["identity", "auth-capabilities"] as const;

/** The card of the page a visitor came from (`useSharedThing`). */
export const sharedThingKey = (path: string | undefined) =>
  ["guest", "shared-thing", path] as const;

/** How long the page waits for the API: past it the form asks for itself, out of sight until then. */
const TIMEOUT_MS = 1_000;
/** The deployment's own settings, the same for every visitor: asked once in this time. */
const KEPT_MS = 60_000;
let kept: { at: number; answer: identity.GetAuthCapabilitiesResponse } | undefined;

async function capabilities(): Promise<identity.GetAuthCapabilitiesResponse | undefined> {
  if (kept && Date.now() - kept.at < KEPT_MS) return kept.answer;
  try {
    const response = await fetch(
      `${serverApiUrl(process.env)}/tokuly.identity.v1.AuthService/GetAuthCapabilities`,
      {
        method: "POST",
        headers: { "content-type": "application/json", [API_VERSION_HEADER]: API_VERSION },
        body: "{}",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!response.ok) return undefined;
    const answer = fromJson(identity.GetAuthCapabilitiesResponseSchema, await response.json(), {
      ignoreUnknownFields: true,
    });
    kept = { at: Date.now(), answer };
    return answer;
  } catch {
    return undefined;
  }
}

/**
 * The loader of the sign-in and sign-up pages. What decides which parts their card has is asked
 * while the server renders the page, so its HTML is the whole form: shown at once, typed into
 * before its code is there, and the same when the code takes it over. The answers travel with the
 * page in the query cache (`src/router.tsx`). In the browser, on the way from another page, the
 * card asks for itself.
 */
export const answerSignIn = createIsomorphicFn()
  .server(async (queries: QueryClient, redirect: string | undefined): Promise<void> => {
    const [offers, shared] = await Promise.all([
      capabilities(),
      redirect
        ? publicCard(
            new URLSearchParams({ path: redirect }),
            getRequest().url,
            process.env,
            "Tokuly",
            getRequestIP({ xForwardedFor: true }),
          )
        : undefined,
    ]);
    if (offers) queries.setQueryData(AUTH_CAPABILITIES_KEY, offers);
    // No card is an answer too: none comes in later, over what is being typed.
    if (redirect) queries.setQueryData(sharedThingKey(redirect), shared?.card ?? null);
  })
  .client(async (_queries: QueryClient, _redirect: string | undefined): Promise<void> => {});
