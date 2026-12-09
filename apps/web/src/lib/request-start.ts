import { createServerFn } from "@tanstack/react-start";
import {
  getCookie,
  getRequest,
  getRequestHeader,
  getRequestIP,
  setCookie,
} from "@tanstack/react-start/server";
import { matchLanguage } from "@tokuly/i18n/language";
import { acceptedLanguage } from "#/lib/accept-language";
import { createI18n, LANGUAGE_COOKIE, type Language, loadAllStrings } from "#/lib/i18n";
import {
  isInvite,
  loadPageThing,
  namesAThing,
  pageCard,
  pageCardLinks,
  pageCardMeta,
  publicOrigin,
  serverApiUrl,
} from "#/lib/page-card";

const SITE_NAME = "Tokuly";

/**
 * Set (readable, nothing secret in it) by the app's hand-off
 * (`/api/auth/handoff`) beside the refresh cookie: a fresh in-app web view
 * has no hint of its own, yet a session is waiting for it.
 */
const HANDOFF_HINT_COOKIE = "tokuly_session_hint";

/** What the server render decides once per page load and hands to the client. */
export interface RequestStart {
  /** The language to render in: the user's saved choice, else what the browser asks for. */
  language: Language;
  title: string;
  description: string;
  /** The hand-off left its hint: the client restores the session without parsing a cookie. */
  handedOff: boolean;
  /**
   * The tags of the card this page shows when its link is pasted elsewhere, built on the server
   * (`#/lib/page-card`): the browser only carries the result.
   */
  cardMeta: ReturnType<typeof pageCardMeta>;
  cardLinks: ReturnType<typeof pageCardLinks>;
}

export const getRequestStart = createServerFn({ method: "GET" }).handler(
  async (): Promise<RequestStart> => {
    const saved = getCookie(LANGUAGE_COOKIE);
    const language = matchLanguage(saved) ?? acceptedLanguage(getRequestHeader("accept-language"));
    const handedOff = getCookie(HANDOFF_HINT_COOKIE) !== undefined;
    // Taken once: the page that read it is the one that restores the session.
    if (handedOff) setCookie(HANDOFF_HINT_COOKIE, "", { path: "/", maxAge: 0, sameSite: "lax" });
    await Promise.all([loadAllStrings(language), loadAllStrings("ja")]);
    const i18n = createI18n(language);
    const t = i18n.getFixedT(language, "common");
    const title = t("document.title");
    const description = t("document.description");

    // What the page's own link names for a visitor without an account: the card other products show.
    const request = getRequest();
    const { pathname } = new URL(request.url);
    const origin = publicOrigin(process.env, request.url);
    const thing = namesAThing(pathname)
      ? await loadPageThing(
          serverApiUrl(process.env),
          new URL(pathname, origin).href,
          getRequestIP({ xForwardedFor: true }),
        )
      : undefined;
    const card = pageCard(
      pathname,
      { origin, title, description, name: SITE_NAME },
      thing && {
        ...thing,
        kindLabel: i18n.getFixedT(language, "engagement")(`subjects.${thing.kind}` as never),
      },
      isInvite(pathname) ? t("document.invite") : undefined,
    );
    return {
      language,
      handedOff,
      title,
      description,
      cardMeta: pageCardMeta(card, SITE_NAME),
      cardLinks: pageCardLinks(card),
    };
  },
);
