/**
 * What a page of the web tells the web screen it is shown in (the web's
 * `lib/embedded.ts` sends them through the web view's bridge):
 * - `ready`: someone is signed in there and the page draws: the loading state goes;
 * - `title`: the name of the page on show, for the header;
 * - `back`: whether a back press has something to do in the page first (an overlay to close, a
 *   page before this one). Android's web view answers that late for a page the web's router
 *   changes without a load, so the page says it.
 *
 * A message is text from a page, and an embed of another site inside the
 * page can send one too: it is read as data, never trusted. Nothing here
 * navigates, a title is plain text of a bounded length, and a `back` that is
 * not true costs one press (`WebScreen` leaves on the next).
 */
export type WebMessage =
  | { type: "ready" }
  | { type: "title"; title: string }
  | { type: "back"; inPage: boolean };

/** The longest title the header takes; a page's name is far shorter. */
const TITLE_LENGTH = 60;

/** The message in `data`, or `null` for anything else. */
export function parseWebMessage(data: unknown): WebMessage | null {
  if (typeof data !== "string" || data.length > 1024) return null;
  let message: unknown;
  try {
    message = JSON.parse(data);
  } catch {
    return null;
  }
  if (!message || typeof message !== "object") return null;
  const { type, title, inPage } = message as { type?: unknown; title?: unknown; inPage?: unknown };
  if (type === "ready") return { type };
  if (type === "back" && typeof inPage === "boolean") return { type, inPage };
  if (type === "title" && typeof title === "string")
    return {
      type,
      // One line of text: no control characters, no line breaks.
      title: [...title.replace(/\p{Cc}+/gu, " ").trim()].slice(0, TITLE_LENGTH).join(""),
    };
  return null;
}

/** The path (with its query and fragment) of `url` when it is a page of `origin`, else `null`. */
export function pagePath(url: string, origin: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.origin !== origin) return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/** Whether two paths name the same page (the query, the fragment and a closing slash aside). */
export function samePage(a: string, b: string): boolean {
  const page = (path: string) => path.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
  return page(a) === page(b);
}
