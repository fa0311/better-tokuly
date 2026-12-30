import { toBinary } from "@bufbuild/protobuf";
import { Code, ConnectError, type StreamRequest, type UnaryRequest } from "@connectrpc/connect";

/** The calls that only ask: their names begin so. */
const READS =
  /^(BatchGet|Check(?!In)|Evaluate|Export|Find|Get|Inspect|List|LookUp|Preview|Resolve(Invite|Links)$|Reverse|Search|Suggest|Watch)/;

/**
 * Bytes of bodies that may be under way at once. A browser takes 64 KiB for all `keepalive` requests
 * of a page together and fails the one that is over it (https://fetch.spec.whatwg.org, "HTTP-network-or-cache
 * fetch"); the rest is for those a page sends as it goes.
 */
const ROOM = 48 * 1024;

/**
 * What answers with a session's tokens. Such a call ends with its page: the next one of the browser starts then
 * (`BrowserSession`), and the server repeats an answer that never arrived.
 */
const SESSIONS = /^(RefreshToken|SignIn|SignUp|SwitchAccount|FinishPasskeySignIn)$/;

const isWrite = (method: string) => !READS.test(method);

/** A write that waits for the next access token, as it is to be sent once there is one. */
export interface WaitingWrite {
  url: string;
  headers: [name: string, value: string][];
  body: Uint8Array<ArrayBuffer>;
}

/**
 * The small writes that wait for the next access token. Such a one is not sent yet, so no browser finishes it when its
 * page is gone. Whoever goes on after the page (its service worker) takes them (`take`) as it goes.
 */
export class WaitingWrites {
  private readonly waiting = new Map<object, () => WaitingWrite>();

  /** `token`, with `request` among the waiting ones until it is there. Rejects if it was taken meanwhile. */
  async until<T>(request: UnaryRequest | StreamRequest, token: Promise<T>): Promise<T> {
    if (request.stream || !isWrite(request.method.name)) return token;
    const { url, header, method, message } = request;
    this.waiting.set(request, () => ({
      url,
      headers: [...header],
      body: toBinary(method.input, message) as Uint8Array<ArrayBuffer>,
    }));
    const [came] = await Promise.allSettled([token]);
    // A page that goes is told that its open requests failed, the one for the token too, in the middle of the
    // event it goes with: until the next task, which it does not live to see, the write can still be taken.
    if (came.status === "rejected") await new Promise((resolve) => setTimeout(resolve, 0));
    // Taken: another sends it, whatever the token came to here.
    if (!this.waiting.delete(request)) throw new ConnectError("sent after its page", Code.Aborted);
    if (came.status === "rejected") throw came.reason;
    return came.value;
  }

  /** Those that wait, as many as there is room for: from now on they are the caller's to send. */
  take(): WaitingWrite[] {
    const taken: WaitingWrite[] = [];
    let bytes = 0;
    for (const [request, write] of this.waiting) {
      const each = write();
      bytes += each.body.byteLength;
      if (bytes > ROOM) break;
      this.waiting.delete(request);
      taken.push(each);
    }
    return taken;
  }
}

/**
 * `fetch`, whose small writes the browser finishes when their page is gone before the answer (left,
 * reloaded, closed): what a person changed was shown to them at once, and is not to be lost. A read,
 * a stream, a session's tokens and a body there is no room for go as they are.
 */
export function outliving(fetch: typeof globalThis.fetch): typeof globalThis.fetch {
  let underWay = 0;
  return async (input, init) => {
    const { body, headers } = init ?? {};
    const size = body instanceof Uint8Array ? body.byteLength : Number.POSITIVE_INFINITY;
    const method = String(input).split("/").pop() ?? "";
    const stream = new Headers(headers).get("content-type") !== "application/proto";
    if (stream || !isWrite(method) || SESSIONS.test(method) || underWay + size > ROOM)
      return fetch(input, init);
    underWay += size;
    try {
      return await fetch(input, { ...init, keepalive: true });
    } finally {
      underWay -= size;
    }
  };
}
