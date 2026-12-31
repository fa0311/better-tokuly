/**
 * The messages between a mini app and Tokuly (`docs/develop/miniapps.md`).
 *
 * They are JSON-RPC 2.0 (https://www.jsonrpc.org/specification), so a mini app
 * can speak to Tokuly with any JSON-RPC client instead of this SDK. A mini app
 * sends a request (`{ jsonrpc: "2.0", id, method: "tokuly/…", params }`);
 * Tokuly answers it once (`{ jsonrpc: "2.0", id, result }` or
 * `{ jsonrpc: "2.0", id, error: { code, message, data: { reason } } }`).
 * Of the specification, two things are not read: batches (an array of
 * requests) and notifications (a request without an `id`); neither is answered.
 *
 * Both sides read what they receive through the schemas below (valibot) and
 * drop anything else: a message that is not JSON-RPC, or whose method is not
 * under `tokuly/`, is not an error, it is somebody else's. A schema keeps
 * only the fields it names.
 *
 * Platform-neutral: the hosts (web, mobile) and the SDK all use it.
 */

import * as v from "valibot";

export const JSONRPC = "2.0";

/** Every method of this protocol is under this prefix: other JSON-RPC talkers on the page use their own. */
export const METHOD_PREFIX = "tokuly/";

/**
 * The version of the methods and what they mean. The mini app says in `tokuly/hello` which one it was
 * built for; a Tokuly that speaks another refuses that call (`PROTOCOL_MISMATCH`) instead of half working.
 */
export const PROTOCOL_VERSION = 2;

/** A request's id, as JSON-RPC has it: the mini app chooses it and gets it back unchanged. */
export type Id = string | number;

/**
 * The scopes a call of this bridge itself needs. `wallet:write` is also one of the API's; every other
 * scope is carried by the token `authorize` leads to.
 */
export type BridgeScope = "profile" | "friends" | "wallet:write";

/** A person as a mini app sees them: never Tokuly's user ID or handle. */
export interface Person {
  /** Theirs for this mini app only: stable for it, different in every other mini app. */
  id: string;
  /** Their display name. */
  name: string;
  /** Empty for people without a picture. */
  avatarUrl: string;
}

/**
 * A command of the manifest (`SetMiniAppManifest`, `commands`): whoever has the mini app among their own types
 * `/name` in a chat or in reply to a community's thread, and it opens there at `path`, with what was typed after the name as the query parameter `text`.
 */
export interface Command {
  /** 1 to 32 lower-case letters, digits and `-`, without the slash. */
  name: string;
  /** What it does, in the list the field offers while it is typed: up to 100 characters on one line. */
  description: string;
  /** The page it opens, on the mini app's origin: `/`, `/split?by=person`. */
  path: string;
}

/** What a mini app learns when it starts. */
export interface Launch {
  /** The path the mini app was opened at (a card's `path`, a command's with its `text`, or the launch URL's). */
  path: string;
  language: "ja" | "en";
  /**
   * Whether a card can be shared: the mini app was opened from a conversation where the person may post, which is a chat
   * or a thread of a community.
   */
  inConversation: boolean;
  /** What the person has allowed so far, of the manifest's scopes. */
  grantedScopes: string[];
  /** The application's ID: `client_id` at the token endpoint. */
  clientId: string;
  api: {
    /** Where the API is, without a slash at the end: every RPC is under it, and `/oauth/token`, which redeems a code. */
    baseUrl: string;
    /** The version of the API this Tokuly was built for (`tokuly-api-version`). */
    version: string;
  };
}

/** Where the device was at one moment, in the words of the browser's Geolocation API. */
export interface Position {
  /** Degrees (WGS 84). */
  latitude: number;
  longitude: number;
  /** How far off it may be, in metres (95% confidence). */
  accuracy: number;
  /** When it was measured, in milliseconds as `Date.now()` counts them. */
  timestamp: number;
}

/** What each call resolves to. */
export interface Results {
  hello: Launch;
  getProfile: Person;
  pickFriends: Person[];
  shareCard: { shared: true };
  /** One reading, which the person gave this once. */
  getCurrentPosition: Position;
  close: { closed: true };
  /**
   * An OAuth authorization code for the scopes asked, redeemed once within 60
   * seconds at the API's `/oauth/token` with the PKCE verifier (and the client
   * secret, for an application that has one).
   */
  authorize: { code: string };
  /** The person paid: `id` is the payment's, for `GetAppPayment` and the webhooks. */
  pay: { id: string; state: "paid" };
}

export type ErrorCode =
  /** The message is a request but breaks a rule (a field, a limit). */
  | "INVALID_REQUEST"
  | "UNKNOWN_METHOD"
  /** The approved manifest does not ask for the scope this call needs. */
  | "SCOPE_NOT_REQUESTED"
  /** The person said no: to the scope, or to giving their position. */
  | "CONSENT_DENIED"
  /** The person closed the picker or the share sheet. */
  | "CANCELLED"
  /** `shareCard` where nothing can be posted: opened from the store or a profile, or in a thread the person cannot reply in. */
  | "NOT_IN_CONVERSATION"
  /**
   * The person said yes and there is no position: the device or its settings do not give Tokuly one,
   * or it does not know where it is.
   */
  | "POSITION_UNAVAILABLE"
  /** The person did not pay: they said no, or closed the sheet. */
  | "PAYMENT_DECLINED"
  /** The person has fewer coins than the payment takes, and closed the sheet. */
  | "INSUFFICIENT_COINS"
  /** The payment is more than the person lets themselves spend in a month. */
  | "SPENDING_LIMIT"
  /** This Tokuly takes no payments to applications. */
  | "PAYMENTS_OFF"
  /** Another call is waiting for the person, or they said no a moment ago. */
  | "BUSY"
  /** Too many authorizations or payments in a minute. */
  | "RATE_LIMITED"
  | "UNAVAILABLE"
  /** `tokuly/hello` named a version of the protocol this Tokuly does not speak. */
  | "PROTOCOL_MISMATCH";

/**
 * The number each reason travels under (`error.code`). The first three are the ones JSON-RPC defines
 * (method not found, invalid params); the others are in the range it leaves to applications. The name
 * travels too, in `error.data.reason`, and is what a mini app should read.
 */
export const ERROR_NUMBERS: Record<ErrorCode, number> = {
  UNKNOWN_METHOD: -32601,
  INVALID_REQUEST: -32602,
  SCOPE_NOT_REQUESTED: 1001,
  CONSENT_DENIED: 1002,
  CANCELLED: 1003,
  NOT_IN_CONVERSATION: 1004,
  BUSY: 1005,
  UNAVAILABLE: 1006,
  PROTOCOL_MISMATCH: 1007,
  RATE_LIMITED: 1008,
  PAYMENT_DECLINED: 1009,
  INSUFFICIENT_COINS: 1010,
  SPENDING_LIMIT: 1011,
  PAYMENTS_OFF: 1012,
  POSITION_UNAVAILABLE: 1013,
};

const REASONS = new Map(
  Object.entries(ERROR_NUMBERS).map(([reason, code]) => [code, reason as ErrorCode]),
);

export interface BridgeError {
  code: ErrorCode;
  message: string;
}

export const LIMITS = {
  titleChars: 60,
  textChars: 200,
  pathChars: 500,
  /** Buttons of one card, and the characters of what one says. */
  buttons: 3,
  labelChars: 30,
  idChars: 64,
  /** Friends one `pickFriends` may return. */
  friends: 20,
  /** Scopes one `authorize` may name. */
  scopes: 100,
  /** A payment's title and its reference. How many coins one may be is for each Tokuly to say. */
  paymentTitleChars: 80,
  referenceChars: 200,
} as const;

// Control characters (other than a line break in a card's text).
// biome-ignore lint/suspicious/noControlCharactersInRegex: that is what it finds
const CONTROL = /[\u0000-\u0009\u000b-\u001f\u007f]/;

/** Limits count characters (code points), not UTF-16 units. */
const chars = (text: string) => [...text].length;

const TITLE_RULE = `card.title must be 1-${LIMITS.titleChars} characters on one line`;
const TEXT_RULE = `card.text must be at most ${LIMITS.textChars} characters`;
const PATH_RULE = "card.path must be a path on the mini app's origin";
const BUTTONS_RULE = `card.buttons must be at most ${LIMITS.buttons} buttons`;
const LABEL_RULE = `a button's label must be 1-${LIMITS.labelChars} characters on one line`;
const BUTTON_PATH_RULE = "a button's path must be a path on the mini app's origin";
const MAX_RULE = `max must be 1-${LIMITS.friends}`;
const SCOPES_RULE = `scopes must be 1-${LIMITS.scopes} scope names`;
const AMOUNT_RULE = "amount must be a whole number of coins, 1 or more";
const PAYMENT_TITLE_RULE = `title must be 1-${LIMITS.paymentTitleChars} characters on one line`;
const REFERENCE_RULE = `reference must be at most ${LIMITS.referenceChars} characters`;
const KEY_RULE = "idempotencyKey must be 8-64 letters, digits, '.', '_', ':' or '-'";
const CHALLENGE_RULE =
  "codeChallenge must be BASE64URL(SHA256(code_verifier)) without padding (RFC 7636 S256)";

/** A path on the mini app's own origin: `/…`, never `//host`, a scheme, a backslash or a line break. */
const ownPath = (rule: string) =>
  v.pipe(
    v.string(rule),
    v.startsWith("/", rule),
    v.check((path) => !path.startsWith("//") && !/[\\\n]/.test(path) && !CONTROL.test(path), rule),
  );

const OwnPathSchema = ownPath(PATH_RULE);

/** The path a mini app may put on a card or on one of its buttons. */
const cardPath = (rule: string) => v.pipe(ownPath(rule), v.maxLength(LIMITS.pathChars, rule));

const CardPathSchema = cardPath(PATH_RULE);

/** Words on one line, 1 to `max` characters. */
const oneLine = (max: number, rule: string) =>
  v.pipe(
    v.string(rule),
    v.trim(),
    v.check(
      (text) =>
        chars(text) >= 1 && chars(text) <= max && !CONTROL.test(text) && !text.includes("\n"),
      rule,
    ),
  );

/** Words that may be left out, of any number of lines, up to `max` characters. */
const optionalText = (max: number, rule: string) =>
  v.optional(
    v.pipe(
      v.string(rule),
      v.trim(),
      v.check((text) => chars(text) <= max && !CONTROL.test(text), rule),
    ),
    "",
  );

/**
 * A card shared to the conversation the mini app was opened from: a title of
 * 1-60 characters on one line, up to 200 characters of text, and the path on
 * the mini app's origin the card opens (`/`, `/?total=1200`; `/` when left out).
 * Up to three `buttons` under it each open the mini app at a path of their own.
 */
const CardSchema = v.object(
  {
    title: oneLine(LIMITS.titleChars, TITLE_RULE),
    text: optionalText(LIMITS.textChars, TEXT_RULE),
    path: v.optional(CardPathSchema, "/"),
    buttons: v.optional(
      v.pipe(
        v.array(
          v.object(
            {
              label: oneLine(LIMITS.labelChars, LABEL_RULE),
              path: cardPath(BUTTON_PATH_RULE),
            },
            BUTTONS_RULE,
          ),
          BUTTONS_RULE,
        ),
        v.maxLength(LIMITS.buttons, BUTTONS_RULE),
      ),
      [],
    ),
  },
  "card is missing",
);

export type Card = v.InferOutput<typeof CardSchema>;

/** A button of a card: what it says, and the path on the mini app's origin it opens. */
export type CardButton = Card["buttons"][number];

const CallSchema = v.variant("method", [
  v.object({ method: v.literal("hello") }),
  v.object({ method: v.literal("getProfile") }),
  v.object({
    method: v.literal("pickFriends"),
    max: v.nullish(
      v.pipe(
        v.number(MAX_RULE),
        v.integer(MAX_RULE),
        v.minValue(1, MAX_RULE),
        v.maxValue(LIMITS.friends, MAX_RULE),
      ),
      LIMITS.friends,
    ),
  }),
  v.object({ method: v.literal("shareCard"), card: CardSchema }),
  /** Asks the person for where the device is now, each time. */
  v.object({ method: v.literal("getCurrentPosition") }),
  v.object({ method: v.literal("close") }),
  v.object({
    method: v.literal("authorize"),
    scopes: v.pipe(
      v.array(v.pipe(v.string(SCOPES_RULE), v.minLength(1, SCOPES_RULE)), SCOPES_RULE),
      v.minLength(1, SCOPES_RULE),
      v.maxLength(LIMITS.scopes, SCOPES_RULE),
    ),
    codeChallenge: v.pipe(v.string(CHALLENGE_RULE), v.regex(/^[A-Za-z0-9_-]{43}$/, CHALLENGE_RULE)),
  }),
  /**
   * Asks the person for a payment to the mini app's developer. The same `idempotencyKey` is the same
   * payment, however often it is asked for.
   */
  v.object({
    method: v.literal("pay"),
    amount: v.pipe(v.number(AMOUNT_RULE), v.safeInteger(AMOUNT_RULE), v.minValue(1, AMOUNT_RULE)),
    title: oneLine(LIMITS.paymentTitleChars, PAYMENT_TITLE_RULE),
    reference: optionalText(LIMITS.referenceChars, REFERENCE_RULE),
    idempotencyKey: v.pipe(v.string(KEY_RULE), v.regex(/^[A-Za-z0-9._:-]{8,64}$/, KEY_RULE)),
  }),
]);

export type Call = v.InferOutput<typeof CallSchema>;

export type Method = Call["method"];

const METHODS: ReadonlySet<string> = new Set(
  CallSchema.options.map((option) => option.entries.method.literal),
);

const IdSchema = v.union([
  v.pipe(v.string(), v.minLength(1), v.maxLength(LIMITS.idChars)),
  v.pipe(v.number(), v.safeInteger()),
]);

/** A request of this protocol, its params still unread: what decides whether it is answered at all. */
const RequestSchema = v.object({
  jsonrpc: v.literal(JSONRPC),
  id: IdSchema,
  method: v.pipe(v.string(), v.startsWith(METHOD_PREFIX)),
  params: v.optional(v.unknown()),
});

const ResponseSchema = v.union([
  v.object({
    jsonrpc: v.literal(JSONRPC),
    id: IdSchema,
    // A code this SDK does not know yet still answers the call.
    error: v.object({
      code: v.number(),
      message: v.fallback(v.string(), ""),
      data: v.fallback(v.optional(v.object({ reason: v.optional(v.string()) })), undefined),
    }),
  }),
  v.object({
    jsonrpc: v.literal(JSONRPC),
    id: IdSchema,
    result: v.unknown(),
  }),
]);

export type Request = { jsonrpc: typeof JSONRPC; id: Id; method: string; params?: unknown };

export type Response =
  | { jsonrpc: typeof JSONRPC; id: Id; result: unknown }
  | {
      jsonrpc: typeof JSONRPC;
      id: Id;
      error: { code: number; message: string; data: { reason: ErrorCode } };
    };

/** What the SDK read of an answer: the result, or why not. */
export type Answer =
  { id: Id; ok: true; result: unknown } | { id: Id; ok: false; error: BridgeError };

/** The request that carries a call: its method under the prefix, everything else as `params`. */
export function requestOf(id: Id, call: Call): Request {
  const { method, ...params } = call;
  return {
    jsonrpc: JSONRPC,
    id,
    method: `${METHOD_PREFIX}${method}`,
    params: method === "hello" ? { protocol: PROTOCOL_VERSION } : params,
  };
}

/** The scope a call of the bridge needs, if any. What `authorize` needs is for the API to say. */
export function scopeOf(call: Call): BridgeScope | undefined {
  if (call.method === "getProfile") return "profile";
  if (call.method === "pickFriends") return "friends";
  if (call.method === "pay") return "wallet:write";
  return undefined;
}

/**
 * Reads what a host received. `undefined` when it is not a request of this
 * protocol (ignore it); `{ error }` for a request that breaks a rule (answer
 * it with the error).
 */
export function readRequest(
  data: unknown,
): { id: Id; call: Call } | { id: Id; error: BridgeError } | undefined {
  const request = v.safeParse(RequestSchema, data);
  if (!request.success) return undefined;
  const { id, params } = request.output;
  const method = request.output.method.slice(METHOD_PREFIX.length);
  if (!METHODS.has(method))
    return {
      id,
      error: { code: "UNKNOWN_METHOD", message: `unknown method ${request.output.method}` },
    };
  // JSON-RPC lets params be left out; by position (an array) they name nothing here.
  if (
    params !== undefined &&
    (typeof params !== "object" || params === null || Array.isArray(params))
  )
    return invalid(id, "params must be an object");
  if (method === "hello") {
    const spoken = (params as { protocol?: unknown } | undefined)?.protocol;
    if (spoken !== PROTOCOL_VERSION)
      return {
        id,
        error: {
          code: "PROTOCOL_MISMATCH",
          message: `this Tokuly speaks version ${PROTOCOL_VERSION} of the mini app protocol: ${
            typeof spoken === "number" && spoken > PROTOCOL_VERSION
              ? "it is older than this mini app"
              : "build the mini app with the current @tokuly/miniapp"
          }`,
        },
      };
  }
  const read = v.safeParse(CallSchema, { ...(params as object | undefined), method });
  return read.success
    ? { id, call: read.output }
    : invalid(id, read.issues[0]?.message ?? "invalid params");
}

const invalid = (id: Id, message: string) => ({
  id,
  error: { code: "INVALID_REQUEST" as const, message },
});

/** A path a card may have: on the mini app's own origin, and not too long. */
export function isCardPath(path: unknown): path is string {
  return v.is(CardPathSchema, path);
}

/**
 * The page a card or a command opens: its path on the launch URL's origin. `undefined`
 * when the path would leave that origin.
 */
export function cardTarget(launchUrl: string, path: string): string | undefined {
  if (!v.is(OwnPathSchema, path)) return undefined;
  try {
    const launch = new URL(launchUrl);
    const target = new URL(path, launch.origin);
    return target.origin === launch.origin ? target.href : undefined;
  } catch {
    return undefined;
  }
}

/** Reads what the SDK received: an answer of this protocol, or `undefined`. */
export function readResponse(data: unknown): Answer | undefined {
  const read = v.safeParse(ResponseSchema, data);
  if (!read.success) return undefined;
  const response = read.output;
  if (!("error" in response)) return { id: response.id, ok: true, result: response.result };
  const { code, message, data: more } = response.error;
  // The name is what counts; a Tokuly that sent only the number is read by it, and a reason this SDK
  // does not know yet is handed on as it came.
  const reason = (more?.reason ?? REASONS.get(code) ?? "UNAVAILABLE") as ErrorCode;
  return { id: response.id, ok: false, error: { code: reason, message } };
}

export const answer = (id: Id, result: unknown): Response => ({
  jsonrpc: JSONRPC,
  id,
  // JSON-RPC needs the member to be there: a call with nothing to say answers `null`.
  result: result === undefined ? null : result,
});

export const refuse = (id: Id, code: ErrorCode, message: string) =>
  ({
    jsonrpc: JSONRPC,
    id,
    error: { code: ERROR_NUMBERS[code], message, data: { reason: code } },
  }) satisfies Response;
