import {
  answer,
  type Call,
  type ErrorCode,
  type Id,
  type Response,
  refuse,
} from "@tokuly/miniapp/protocol";

/**
 * A call of a mini app with the way back to it: answered once, and only while the page that asked is
 * the one in the frame. Another page there (a link followed, a reload) hears nothing of it.
 */
export interface Asked {
  readonly call: Call;
  /** Its page is not in the frame any more. */
  gone(): boolean;
  answer(result: unknown): void;
  refuse(code: ErrorCode, message: string): void;
}

/**
 * The calls of whatever page a host's frame shows, told apart by page. `send` hands a response to the
 * frame; the host says when the page changed, by what its platform reports:
 *
 * - `left()`: the page goes now (a reload, a navigation that starts: the app's web view says so).
 * - `loaded()`: the frame finished loading a page. It is all a browser tells of a frame of another
 *   origin, and the page has been running for a moment by then: what was asked since its `hello`
 *   (every page's first call) is its own.
 */
export function pageCalls(send: (response: Response) => void) {
  /** The number of the last call. */
  let last = 0;
  /** Calls before this one are of a page that is gone. */
  let first = 1;
  let shown = false;
  /** The last `hello` that no loaded page is known to have said: one of a page that is loading. */
  let hello: number | undefined;
  /** The page loaded last had not said `hello` by then (the two race): the next one is its own. */
  let owed = false;
  return {
    asked(id: Id, call: Call): Asked {
      last += 1;
      const number = last;
      if (call.method === "hello") {
        if (owed) owed = false;
        else hello = number;
      }
      let answered = false;
      const say = (response: Response) => {
        if (answered || number < first) return;
        answered = true;
        send(response);
      };
      return {
        call,
        gone: () => number < first,
        answer: (result) => say(answer(id, result)),
        refuse: (code, message) => say(refuse(id, code, message)),
      };
    },
    left(): void {
      first = last + 1;
      shown = false;
      hello = undefined;
      owed = false;
    },
    loaded(): void {
      if (shown) first = hello ?? last + 1;
      shown = true;
      owed = hello === undefined;
      hello = undefined;
    },
  };
}
