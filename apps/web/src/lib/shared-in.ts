/**
 * What another app shares with the installed web app (the manifest's `share_target`), from the
 * operating system's share sheet to a composer.
 *
 * The share arrives as a form posted to `SHARE_IN_PATH`. Only the service worker can read a
 * posted form, so it keeps what the form carried in a cache of its own (`stashShared`) and sends
 * the browser on to the page of the same address, which reads it back (`readShared`) and asks
 * where it should go. The choice hands it to that place's composer (`handShared` /
 * `takeShared`), which adds the files the way it adds dropped ones. What was shared waits in the
 * cache until it is handed over or dismissed, so signing in on the way does not lose it.
 *
 * This file runs in the worker too: nothing here may need a window.
 */

/** Where shares are posted, and the page that offers where they go. */
export const SHARE_IN_PATH = "/share-in";
/** The form's field for files (`share_target.params.files[].name` in the manifest). */
export const SHARE_IN_FILES = "files";
/** The cache that holds one share on its way; its name is among the worker's known caches. */
export const SHARED_CACHE = "tokuly-shared-in-v1";
const META = "/__shared-in/meta";
const fileAddress = (index: number) => `/__shared-in/file/${index}`;
/** More than any composer takes; the composer's own rules say how many it keeps. */
const MAX_FILES = 10;

export interface SharedIn {
  /** The title, the text and the link of the share, a line each. */
  text: string;
  files: File[];
}

interface Meta {
  text: string;
  files: { name: string; type: string; lastModified: number }[];
}

/** The share's title, text and link as one text: a line each, a repeated one once. */
export function sharedText(...parts: (string | null | undefined)[]): string {
  let lines: string[] = [];
  for (const part of parts) {
    const line = (part ?? "").trim();
    // Apps often send the link as the text too, or the title inside the text.
    if (!line || lines.some((kept) => kept.includes(line))) continue;
    lines = [...lines.filter((kept) => !line.includes(kept)), line];
  }
  return lines.join("\n");
}

const textOf = (value: FormDataEntryValue | null): string =>
  typeof value === "string" ? value : "";

/** The worker's part: keeps what the posted form carried, in place of any share kept before. */
export async function stashShared(form: FormData): Promise<void> {
  const files = form
    .getAll(SHARE_IN_FILES)
    .filter((value): value is File => typeof value !== "string" && value.size > 0)
    .slice(0, MAX_FILES);
  await caches.delete(SHARED_CACHE);
  const cache = await caches.open(SHARED_CACHE);
  await Promise.all(
    files.map((file, index) =>
      cache.put(
        fileAddress(index),
        new Response(file, {
          headers: { "content-type": file.type || "application/octet-stream" },
        }),
      ),
    ),
  );
  const meta: Meta = {
    text: sharedText(textOf(form.get("title")), textOf(form.get("text")), textOf(form.get("url"))),
    files: files.map((file) => ({
      name: file.name,
      type: file.type,
      lastModified: file.lastModified,
    })),
  };
  await cache.put(
    META,
    new Response(JSON.stringify(meta), { headers: { "content-type": "application/json" } }),
  );
}

/** The page's part: the share that waits, or `undefined` when there is none. */
export async function readShared(): Promise<SharedIn | undefined> {
  if (typeof caches === "undefined" || !(await caches.has(SHARED_CACHE))) return undefined;
  const cache = await caches.open(SHARED_CACHE);
  const stored = await cache.match(META);
  if (!stored) return undefined;
  const meta = (await stored.json()) as Meta;
  const files = await Promise.all(
    meta.files.map(async (file, index) => {
      const body = await (await cache.match(fileAddress(index)))?.blob();
      return body
        ? new File([body], file.name, { type: file.type, lastModified: file.lastModified })
        : undefined;
    }),
  );
  return { text: meta.text, files: files.filter((file) => file !== undefined) };
}

/** Forgets the share that waits: it was handed to a composer, or dismissed. */
export async function clearShared(): Promise<void> {
  if (typeof caches !== "undefined") await caches.delete(SHARED_CACHE);
}

/** Where a share goes on: a conversation, a new note or a new story. */
export type SharedTarget = `chat:${string}` | "note" | "story";

let handed: { to: SharedTarget; shared: SharedIn } | undefined;

/** Gives the share to the composer of `to`, which takes it when it opens. */
export function handShared(to: SharedTarget, shared: SharedIn): void {
  handed = { to, shared };
}

/** Whether a share waits for the composer of `to`. */
export const hasShared = (to: SharedTarget): boolean => handed?.to === to;

/** The share that waits for the composer of `to`, once. */
export function takeShared(to: SharedTarget): SharedIn | undefined {
  if (handed?.to !== to) return undefined;
  const { shared } = handed;
  handed = undefined;
  return shared;
}
