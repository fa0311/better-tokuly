/**
 * The SDK a mini app runs inside Tokuly.
 *
 *   import { connect } from "@tokuly/miniapp";
 *   const tokuly = await connect({ hostOrigins: ["https://tokuly.app"] });
 *   const me = await tokuly.getProfile();          // asks the person once
 *   const friends = await tokuly.pickFriends({ max: 5 });
 *   await tokuly.shareCard({ title: "割り勘", text: "1人 ¥1,200", path: "/?total=3600" });
 *
 * Where the device is, this once; the person says yes each time.
 *
 *   const { latitude, longitude } = await tokuly.getCurrentPosition();
 *
 * Selling something for coins: the person confirms each payment on Tokuly's own sheet.
 *
 *   const { id } = await tokuly.pay({ amount: 100, title: "ヒント5回", reference: "hints-5" });
 *
 * Everything else Tokuly can do goes through its API, with an OAuth token the
 * person allowed (`./session.ts`):
 *
 *   import { ChatService } from "@tokuly/miniapp/api/chat";
 *   const session = await tokuly.authorize(["chat:read"]);   // asks only for what is new
 *   const { conversations } = await session.client(ChatService).listConversations({});
 *
 * It talks only to the Tokuly that framed it: on the web, the parent window,
 * addressed by its origin, which must be one of `hostOrigins`; only messages
 * from that window and origin are read. In the mobile app, the native bridge
 * of its WebView.
 *
 * The messages are JSON-RPC 2.0 (`./protocol.ts`): this SDK is the easy way to
 * send them, not the only one.
 */
import { BridgeError } from "./errors.ts";
import {
  type Call,
  type CardButton,
  type Launch,
  type Method,
  type Person,
  type Position,
  type Request,
  type Results,
  readResponse,
  requestOf,
} from "./protocol.ts";
import { openSession, type Session } from "./session.ts";

export { BridgeError, reasonOf } from "./errors.ts";
export type { Card, CardButton, Command, ErrorCode, Launch, Person, Position } from "./protocol.ts";
export type { Session } from "./session.ts";

export interface ConnectOptions {
  /**
   * The Tokuly origins this mini app accepts as its host, e.g. `["https://tokuly.app"]`. A Japanese
   * name may be written as people read it (`https://とくりー.example`).
   */
  hostOrigins: string[];
  /** How long to wait for an answer that needs no person (default 10 s). */
  timeoutMs?: number;
}

export interface MiniApp {
  launch: Launch;
  /** Who the person is. Needs the `profile` scope; Tokuly asks the person the first time. */
  getProfile(): Promise<Person>;
  /** Friends the person picks, each time. Needs the `friends` scope. */
  pickFriends(options?: { max?: number }): Promise<Person[]>;
  /**
   * Shares a card to the conversation the mini app was opened from (a chat, or a community's thread, where
   * it is the person's reply); the person confirms it. Up to three `buttons` stand under it: each opens the
   * mini app at its own `path`, which is where the page reads what was pressed (`launch.path`).
   */
  shareCard(card: {
    title: string;
    text?: string;
    path?: string;
    buttons?: readonly CardButton[];
  }): Promise<void>;
  /**
   * Where the device is now: one reading, which the person gives on Tokuly's own sheet, each time. Needs no
   * scope. Refused with `CONSENT_DENIED` when they say no, `POSITION_UNAVAILABLE` when the device or
   * its settings give none. (`navigator.geolocation` is closed to a mini app.)
   */
  getCurrentPosition(): Promise<Position>;
  /**
   * A session of the API with `scopes` (of the manifest's), for the page itself: an application
   * without a secret. Tokuly asks the person only for what they have not allowed yet; when the
   * token runs out the session gets another by itself.
   */
  authorize(scopes: string[]): Promise<Session>;
  /**
   * The same for the mini app's own server, which keeps the tokens: an authorization code for the
   * RFC 7636 `S256` challenge of a verifier only the server knows. The server redeems it once,
   * within 60 seconds, at `launch.api.baseUrl` + `/oauth/token`, with the verifier and its client secret.
   */
  authorizeCode(scopes: string[], codeChallenge: string): Promise<string>;
  /**
   * Asks the person to pay you `amount` coins; resolves once they have. Needs the `wallet:write` scope.
   * `title` is what they read (up to 80 characters), `reference` your own (an order number, say).
   *
   * Hand over what was bought only once your server has seen the payment as paid (`GetAppPayment` or
   * the webhook `app_payment.paid`): a page can be made to say anything. In your own draft it is a trial, marked
   * `trial` there, and no coins move.
   *
   * The same `idempotencyKey` is the same payment: name one when you may ask again for an order, after
   * a lost connection say. Left out, every call is a payment of its own.
   *
   * Refused with `PAYMENT_DECLINED`, `INSUFFICIENT_COINS`, `SPENDING_LIMIT`, `PAYMENTS_OFF` and the
   * reasons every call has (`reasonOf`).
   */
  pay(payment: {
    amount: number;
    title: string;
    reference?: string;
    idempotencyKey?: string;
  }): Promise<Results["pay"]>;
  /** Asks Tokuly to close the mini app. */
  close(): void;
}

/** What the SDK needs of the page it runs in; the browser's by default. */
export interface Environment {
  /** Sends a request to the host. */
  send(request: Request): void;
  /** Calls `receive` with every message from the host, and nothing else. */
  listen(receive: (data: unknown) => void): void;
}

interface NativeBridge {
  postMessage(message: string): void;
}

/** An address as a browser names its origin: the host in ASCII, no slash at the end. */
function originOf(address: string): string {
  if (!URL.canParse(address))
    throw new TypeError(`hostOrigins takes origins such as https://tokuly.app, not ${address}`);
  return new URL(address).origin;
}

/** The page's way to Tokuly: the native bridge in the mobile app, the parent window on the web. */
export function browserEnvironment(hostOrigins: string[]): Environment {
  const native = (window as unknown as { ReactNativeWebView?: NativeBridge }).ReactNativeWebView;
  if (native)
    return {
      send: (request) => native.postMessage(JSON.stringify(request)),
      // The app hands answers to the page itself: no window sent them.
      listen: (receive) =>
        window.addEventListener("message", (event) => {
          if (event.source === null && event.origin === "") receive(event.data);
        }),
    };
  if (window.parent === window || hostOrigins.length === 0)
    throw new BridgeError("NOT_IN_TOKULY", "this page is not open inside Tokuly");
  const accepted = hostOrigins.map(originOf);
  // Until Tokuly answered, a request goes to each accepted origin: the browser
  // delivers it only if the parent has that origin. The one that answers is
  // the host from then on. (No `document.referrer`: a page the frame
  // navigated to has none.)
  let host: string | undefined;
  return {
    send: (request) => {
      for (const origin of host ? [host] : accepted) window.parent.postMessage(request, origin);
    },
    listen: (receive) =>
      window.addEventListener("message", (event) => {
        if (event.source !== window.parent) return;
        if (host ? event.origin !== host : !accepted.includes(event.origin)) return;
        host = event.origin;
        receive(event.data);
      }),
  };
}

/** Starts talking to Tokuly; resolves once Tokuly answered with the launch details. */
export async function connect(
  options: ConnectOptions,
  environment: Environment = browserEnvironment(options.hostOrigins),
): Promise<MiniApp> {
  const timeoutMs = options.timeoutMs ?? 10_000;
  const waiting = new Map<
    string | number,
    { resolve(result: unknown): void; reject(error: Error): void }
  >();
  environment.listen((data) => {
    const response = readResponse(data);
    const pending = response && waiting.get(response.id);
    if (!response || !pending) return;
    waiting.delete(response.id);
    if (response.ok) pending.resolve(response.result);
    else pending.reject(new BridgeError(response.error.code, response.error.message));
  });

  let counter = 0;
  /** Calls that wait for the person (consent, picker, share, position and payment sheets) are not timed. */
  const call = <M extends Method>(request: Extract<Call, { method: M }>, timed: boolean) =>
    new Promise<Results[M]>((resolve, reject) => {
      counter += 1;
      const id = `${Date.now().toString(36)}-${counter}`;
      const timer = timed
        ? setTimeout(() => {
            waiting.delete(id);
            reject(new BridgeError("TIMEOUT", `${request.method} got no answer`));
          }, timeoutMs)
        : undefined;
      waiting.set(id, {
        resolve: (result) => {
          clearTimeout(timer);
          resolve(result as Results[M]);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        },
      });
      environment.send(requestOf(id, request));
    });

  const launch = await call({ method: "hello" }, true);
  const authorizeCode = async (scopes: string[], codeChallenge: string) =>
    (await call({ method: "authorize", scopes, codeChallenge }, false)).code;
  return {
    launch,
    getProfile: () => call({ method: "getProfile" }, false),
    pickFriends: ({ max = 20 } = {}) => call({ method: "pickFriends", max }, false),
    shareCard: async ({ title, text = "", path = "/", buttons = [] }) => {
      const card = { title, text, path, buttons: [...buttons] };
      await call({ method: "shareCard", card }, false);
    },
    getCurrentPosition: () => call({ method: "getCurrentPosition" }, false),
    authorize: (scopes) => openSession(launch, scopes, authorizeCode),
    authorizeCode,
    pay: ({ amount, title, reference = "", idempotencyKey = crypto.randomUUID() }) =>
      call({ method: "pay", amount, title, reference, idempotencyKey }, false),
    close: () => void call({ method: "close" }, true).catch(() => undefined),
  };
}
