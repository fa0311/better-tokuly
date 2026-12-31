import { create } from "@bufbuild/protobuf";
import { type common, type community, errorReason } from "@tokuly/api";
import { MiniAppCardSchema } from "@tokuly/api/gen/tokuly/common/v1/common_pb.js";
import type * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { API_VERSION } from "@tokuly/api/version";
import {
  type BridgeScope,
  type Call,
  type Card,
  cardTarget,
  type ErrorCode,
  type Launch,
  type Person,
  scopeOf,
} from "@tokuly/miniapp/protocol";
import { type MiniAppLink, readMiniAppLink } from "./link";

/**
 * Where a mini app was opened from, when something can be posted there: a conversation of the chat, or a
 * community's thread, whether from the thread itself, a reply in it or its reply field. A card it shares goes there.
 */
export interface MiniAppPlace {
  kind: "conversation" | "thread";
  /** The conversation's or the thread's UUID. */
  id: string;
}

/** The place an address names (`placeParams`). */
export function placeOf({ c, t }: { c?: string; t?: string }): MiniAppPlace | undefined {
  if (c) return { kind: "conversation", id: c };
  return t ? { kind: "thread", id: t } : undefined;
}

/**
 * The place a thread is to a mini app opened from it, a reply in it or its reply field: none where the person may not
 * reply, so that the mini app hears it at the start.
 */
export const threadPlace = ({
  id,
  viewer,
}: Pick<community.Thread, "id" | "viewer">): MiniAppPlace | undefined =>
  viewer?.canReply ? { kind: "thread", id } : undefined;

/** What an address of a mini app says of its place: `c` for a conversation, `t` for a thread. */
export const placeParams = (place: MiniAppPlace | undefined): { c?: string; t?: string } =>
  place ? { [place.kind === "conversation" ? "c" : "t"]: place.id } : {};

/**
 * The page that runs a mini app: `/miniapps/<id>`, with the card's or
 * the command's path (`p`), the place it was opened from (a conversation, `c`, or a thread, `t`), the page of Tokuly to
 * come back to where that is no conversation (`b`), whether it is the owner's
 * draft (`draft=1`) and the origin of the copy opened (`o`), which the page's
 * Content-Security-Policy allows as its only frame.
 */
export function miniAppHref(
  appId: string,
  {
    path = "",
    place,
    from = "",
    draft = false,
    origin = "",
  }: {
    path?: string;
    place?: MiniAppPlace;
    from?: string;
    draft?: boolean;
    origin?: string;
  } = {},
): string {
  const query = new URLSearchParams();
  if (path) query.set("p", path);
  for (const [key, id] of Object.entries(placeParams(place))) query.set(key, id);
  // A conversation is its own page to come back to.
  if (from && place?.kind !== "conversation") query.set("b", from);
  if (draft) query.set("draft", "1");
  if (origin) query.set("o", origin);
  const search = query.toString();
  return `/miniapps/${appId}${search ? `?${search}` : ""}`;
}

/** The page about a mini app: what it is for, what it may be given, opening and removing it. */
export const miniAppPageHref = (appId: string) => `/miniapps/${appId}/about`;

/** The message that sends a mini app itself (from the store or the chat's picker): its link alone. */
export function miniAppMessage(appId: string, webOrigin: string): string {
  return `${new URL(webOrigin).origin}${miniAppHref(appId)}`;
}

/**
 * The mini app a message is nothing but the link of (one sent from the store):
 * its card then stands for the whole message, with no address above it.
 */
export function miniAppLinkAlone(text: string, webOrigin: string): MiniAppLink | undefined {
  const trimmed = text.trim();
  if (!trimmed || /\s/.test(trimmed)) return undefined;
  return readMiniAppLink(trimmed, webOrigin);
}

/** A card a mini app shares, as a message carries it. */
export function postedCard(
  { title, text, path, buttons }: Card,
  appId: string,
): common.MiniAppCard {
  return create(MiniAppCardSchema, { appId, title, text, path, buttons });
}

/** What a posted card offers whoever sees it. */
export interface CardOffer {
  /**
   * `reading`: whether they may open the mini app is not known yet; `closed`: they may not (taken down, for
   * adults only). Its words show all the while; its buttons only when `open`, and their room from the start.
   */
  state: "reading" | "open" | "closed";
  /** What the card itself opens; empty for the launch URL. */
  path: string;
  buttons: { label: string; path: string }[];
}

/** The one rule of every client for a posted card: what it opens and whether its buttons are there. */
export function cardOffer(
  card: common.MiniAppCard,
  miniApp: { data?: { miniApp?: unknown }; isPending: boolean },
): CardOffer {
  // `/` is the mini app as it starts, as in the link the server writes from a card.
  const opens = (path: string) => (path === "/" ? "" : path);
  return {
    state: miniApp.data?.miniApp ? "open" : miniApp.isPending ? "reading" : "closed",
    path: opens(card.path),
    buttons: card.buttons.map(({ label, path }) => ({ label, path: opens(path) })),
  };
}

/**
 * A person as the server hands them to a mini app (`GetMiniAppPeople`): the
 * mini app's own ID for them, never Tokuly's.
 */
export function personOf(person: dev.MiniAppPerson): Person {
  return { id: person.appUserId, name: person.name, avatarUrl: person.avatarUrl };
}

export interface Refusal {
  kind: "refuse";
  code: ErrorCode;
  message: string;
}

/** What a host does with a call before running it. */
export type Step =
  | { kind: "run" }
  /** Ask the person to grant this scope first (once per mini app). */
  | { kind: "ask"; scope: BridgeScope }
  | Refusal;

/**
 * Decides whether a call may run: its scope must be one the approved manifest
 * asks for (`requested`) and one the person granted, and a card needs a
 * place to go to (`MiniAppPlace`), which mini apps know as a conversation. `authorize` runs at once: what its scopes need is
 * the server's to say (`authorizeMiniApp`).
 */
export function nextStep(
  call: Call,
  {
    requested,
    granted,
    inConversation,
  }: { requested: string[]; granted: string[]; inConversation: boolean },
): Step {
  if (call.method === "shareCard" && !inConversation)
    return {
      kind: "refuse",
      code: "NOT_IN_CONVERSATION",
      message: "open the mini app from a chat or a community's thread to share",
    };
  const scope = scopeOf(call);
  if (!scope) return { kind: "run" };
  if (!requested.includes(scope))
    return {
      kind: "refuse",
      code: "SCOPE_NOT_REQUESTED",
      message: `the manifest does not ask for ${scope}`,
    };
  return granted.includes(scope) ? { kind: "run" } : { kind: "ask", scope };
}

/** How long a mini app may not open another sheet after the person closed one. */
export const QUIET_AFTER_NO_MS = 3000;

/**
 * How long a sheet's hand-over (the grant, the card's message) may take. The
 * sheet cannot be closed while it runs, and a request that never answers
 * (a phone between networks; React Native's Android requests have no
 * timeout of their own) would keep it up for good, over Tokuly's bar.
 */
export const HAND_OVER_TIMEOUT_MS = 15_000;

/** Whether a question may be put to the person now. */
interface Attention {
  /** One is before them already. */
  waiting: boolean;
  /** Until when no sheet opens, after they said no. */
  quietUntil: number;
  now: number;
}

/**
 * The two rules of the sheets: one question to the person at a time, and after
 * a "no" none for a moment. A mini app that asks again at once would keep the
 * person from Tokuly's bar (back, report).
 */
export function mayAsk({ waiting, quietUntil, now }: Attention): Refusal | undefined {
  if (waiting)
    return { kind: "refuse", code: "BUSY", message: "another call is waiting for the person" };
  if (now < quietUntil)
    return { kind: "refuse", code: "BUSY", message: "the person just said no; ask again later" };
  return undefined;
}

/** The calls the person answers each time. */
const OPENS_A_SHEET: ReadonlySet<Call["method"]> = new Set([
  "pickFriends",
  "shareCard",
  "pay",
  "getCurrentPosition",
]);

/**
 * What a host does with a call that just arrived: `nextStep`, behind the rules
 * of the sheets (`mayAsk`). While one is before the person, only `hello` is answered.
 */
export function admit(
  call: Call,
  { waiting, quietUntil, now, ...state }: Parameters<typeof nextStep>[1] & Attention,
): Step {
  if (waiting && call.method !== "hello")
    return { kind: "refuse", code: "BUSY", message: "another call is waiting for the person" };
  const step = nextStep(call, state);
  if (step.kind === "refuse") return step;
  const asks = step.kind === "ask" || OPENS_A_SHEET.has(call.method);
  return (asks && mayAsk({ waiting: false, quietUntil, now })) || step;
}

/**
 * What a host loads and tells the mini app at `hello`: the card's or the
 * command's page on the approved origin (`cardPath`), or the launch URL when there is none or
 * it would leave that origin; the scopes granted; and where the API is, for the token `authorize` leads to.
 */
export function opening({
  appId,
  apiUrl,
  launchUrl,
  cardPath,
  language,
  inConversation,
  granted,
}: {
  appId: string;
  apiUrl: string;
  launchUrl: string;
  cardPath: string | undefined;
  language: string;
  inConversation: boolean;
  granted: string[];
}): { src: string; launch: Launch } {
  const src = (cardPath && cardTarget(launchUrl, cardPath)) || launchUrl;
  const url = new URL(src);
  return {
    src,
    launch: {
      path: url.pathname + url.search,
      language: language.startsWith("ja") ? "ja" : "en",
      inConversation,
      grantedScopes: granted,
      clientId: appId,
      api: { baseUrl: apiUrl, version: API_VERSION },
    },
  };
}

/** What an `authorize` of the bridge comes to. */
export type Authorization =
  | { kind: "code"; code: string }
  /** The person has not allowed these yet: grant them, then authorise again. */
  | { kind: "ask"; scopes: dev.ScopeInfo[] }
  | Refusal;

/**
 * Asks the server for a mini app's authorization code (`AuthorizeMiniApp`) and
 * says what comes next, in the bridge's words. The code goes nowhere else: the
 * host hands it to the mini app's approved origin only. `asked`: the person was
 * asked just now, so what is still missing was withdrawn again. `authorize` answers
 * `undefined` once another account took over (the app's `asAccount`).
 */
export async function authorizeMiniApp(
  authorize: () => Promise<Pick<dev.AuthorizeMiniAppResponse, "code" | "toAllow"> | undefined>,
  asked: boolean,
): Promise<Authorization> {
  try {
    const response = await authorize();
    if (!response)
      return { kind: "refuse", code: "UNAVAILABLE", message: "another account is signed in" };
    const { code, toAllow } = response;
    if (toAllow.length === 0) return { kind: "code", code };
    if (!asked) return { kind: "ask", scopes: toAllow };
    return { kind: "refuse", code: "CONSENT_DENIED", message: "the person withdrew it" };
  } catch (error) {
    const reason = errorReason(error);
    const refusal = reason === undefined ? undefined : AUTHORIZE_REFUSALS[reason];
    return {
      kind: "refuse",
      code: refusal ?? "UNAVAILABLE",
      message: refusal && error instanceof Error ? error.message : "no code could be made",
    };
  }
}

/** The server's reasons a mini app's developer acts on, in the bridge's words. */
const AUTHORIZE_REFUSALS: Partial<Record<string, ErrorCode>> = {
  SCOPE_NOT_REQUESTED: "SCOPE_NOT_REQUESTED",
  SCOPES_REQUIRED: "INVALID_REQUEST",
  CODE_CHALLENGE_INVALID: "INVALID_REQUEST",
  RATE_LIMITED: "RATE_LIMITED",
};

/** How much of a scope the manifest asks for is granted: writing includes reading, which may be all there is so far. */
export function grantOf(scope: string, granted: string[]): "all" | "read" | undefined {
  if (granted.includes(scope)) return "all";
  return granted.includes(scope.replace(/:write$/, ":read")) ? "read" : undefined;
}

/** Whether a scope is carried by a token to the API, which knows people by Tokuly's own IDs. */
export const reachesApi = (scope: Pick<dev.ScopeInfo, "domain">) => scope.domain !== "";
