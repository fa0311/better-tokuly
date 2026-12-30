import { accountIsKept } from "../src/lib/kept-db";
import { stamped, storable } from "./policy";

/**
 * Opening the app without a connection: the document of a signed-in page, kept beside the built
 * files it runs on. The page then shows what this browser kept of the account
 * (`src/stores/kept.ts`) and reads again once the server answers.
 *
 * One document serves every address below: the server puts nothing of the address or of anybody in
 * it (signed-in pages render in the browser), and it is asked for without cookies. It comes with
 * its own headers, so its Content-Security-Policy still names the nonce its scripts carry. It is
 * the running page's build, or none: a document is kept only once every file it names is there.
 *
 * It answers only while an account is kept: after a sign-out the offline page does.
 */
const KEPT_DOCUMENT = "/chat";

/** The addresses whose code every visit loads ahead (`AHEAD_PATHS` of the page's frame) and whose data is kept. */
export const opensKept = (path: string): boolean =>
  /^\/(?:map|chat|notes|notifications)(?:\/|$)/.test(path);

/** What a page says of itself when it asks to be kept. */
export interface KeepApp {
  /** The path of the script it started from: which build it runs. */
  entry: string;
  language: string;
  /** The paths of the built files it has loaded, some of them before the worker ran. */
  assets: string[];
}

const ENTRY = "x-tokuly-entry";
const LANGUAGE = "x-tokuly-language";
/** Built files fetched at once. */
const AT_ONCE = 6;

type Files = Pick<Cache, "match" | "put">;
type Fetch = (request: Request) => Promise<Response>;

/** The built files a document names. */
export const filesOf = (html: string): string[] => [
  ...new Set(html.match(/\/assets\/[\w./-]+?-[\w-]{8,}\.[a-z0-9]+/gi)),
];

/** Keeps the document for the build and the language of the page that asks, and the files it lacks. */
export async function keepApp(
  page: KeepApp,
  {
    documents,
    assets,
    origin,
    fetch,
  }: { documents: Files; assets: Files; origin: string; fetch: Fetch },
): Promise<void> {
  const store = async (paths: string[]) => {
    const waiting = [...paths];
    const next = async (): Promise<void> => {
      const path = waiting.pop();
      if (!path) return;
      const url = new URL(path, origin).href;
      if (!(await assets.match(url, { ignoreVary: true }))) {
        const response = await fetch(new Request(url));
        if (!storable(response, origin)) throw new Error(`${path} cannot be kept`);
        await assets.put(url, await stamped(response));
      }
      return next();
    };
    await Promise.all(Array.from({ length: AT_ONCE }, next));
  };

  const url = new URL(KEPT_DOCUMENT, origin).href;
  const held = await documents.match(url);
  if (held?.headers.get(ENTRY) !== page.entry || held.headers.get(LANGUAGE) !== page.language) {
    const response = await fetch(
      new Request(url, {
        cache: "no-store",
        credentials: "omit",
        headers: { "accept-language": page.language },
      }),
    );
    const html = await response.clone().text();
    const files = filesOf(html);
    // The server already has another build than the page: kept when a page of that build asks.
    if (response.status !== 200 || !files.includes(page.entry)) return;
    await store(files);
    const kept = await stamped(response);
    kept.headers.set(ENTRY, page.entry);
    kept.headers.set(LANGUAGE, page.language);
    await documents.put(url, kept);
  }
  await store(page.assets);
}

/** Leaves the newest `most` of the built files: the ones stored first go, but never what the page at hand runs on. */
export async function dropOldest(
  assets: Pick<Cache, "keys" | "delete">,
  most: number,
  inUse: string[],
): Promise<void> {
  // In the order they were stored.
  const held = await assets.keys();
  const used = new Set(inUse);
  const old = held.filter(({ url }) => !used.has(new URL(url).pathname));
  await Promise.all(
    old
      .slice(0, Math.max(0, held.length - most))
      .map((request) => assets.delete(request, { ignoreVary: true })),
  );
}

/** The app for a page load the network does not answer, if an account is kept. */
export async function keptApp(documents: Files, origin: string): Promise<Response | undefined> {
  const document = await documents.match(new URL(KEPT_DOCUMENT, origin).href);
  return document && (await accountIsKept()) ? document : undefined;
}
