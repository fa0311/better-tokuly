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
 * `fetch`, whose small writes the browser finishes when their page is gone before the answer (left,
 * reloaded, closed): what a person changed was shown to them at once, and is not to be lost. A read,
 * a stream and a body there is no room for go as they are.
 */
export function outliving(fetch: typeof globalThis.fetch): typeof globalThis.fetch {
  let underWay = 0;
  return async (input, init) => {
    const { body, headers } = init ?? {};
    const size = body instanceof Uint8Array ? body.byteLength : Number.POSITIVE_INFINITY;
    const method = String(input).split("/").pop() ?? "";
    const stream = new Headers(headers).get("content-type") !== "application/proto";
    if (stream || READS.test(method) || underWay + size > ROOM) return fetch(input, init);
    underWay += size;
    try {
      return await fetch(input, { ...init, keepalive: true });
    } finally {
      underWay -= size;
    }
  };
}
