import { type Api, createApi, identity } from "@tokuly/api";
import { browserSession } from "@tokuly/api/browser-session";
import { noteServerTime } from "@tokuly/core/server/clock";
import i18n from "#/lib/i18n";
import { renewedByWorker } from "#/lib/late-writes";
import { owedSignOut } from "#/lib/owed-sign-out";

/**
 * The single API instance of the web app.
 *
 * The browser always talks to its own origin: the edge proxy (or the dev
 * server's proxy rule) forwards `/api/*` to the backend, so the refresh cookie
 * is first-party.
 */
export const API_PATH = "/api";
let instance: Api | null = null;

export function api(): Api {
  if (!instance) {
    if (typeof window === "undefined") throw new Error("the API client is browser-only");
    const baseUrl = `${window.location.origin}${API_PATH}`;
    const outside = () => {
      const state = instance?.session.state;
      return renewedByWorker(baseUrl, state?.status === "signedIn" ? state.sessionId : undefined);
    };
    instance = createApi({
      baseUrl,
      client: "web",
      owedSignOut,
      browserSession: { ...browserSession(), outside },
      language: () => i18n.language,
      onServerTime: noteServerTime,
    });
  }
  return instance;
}

// Typed clients, created lazily. Feature modules add their own next to their code.
export const authClient = () => api().service(identity.AuthService);
export const accountClient = () => api().service(identity.AccountService);
export const profileClient = () => api().service(identity.ProfileService);
