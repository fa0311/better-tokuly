import "fake-indexeddb/auto";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type KeepApp, keepApp, keptApp, opensKept } from "./app-shell";

const ORIGIN = "https://tokuly.test";
const page = (build: string, extra: Partial<KeepApp> = {}): KeepApp => ({
  entry: `/assets/index-${build}.js`,
  language: "ja",
  assets: [`/assets/chat-${build}.js`],
  ...extra,
});

function files() {
  const held = new Map<string, Response>();
  const key = (request: RequestInfo | URL) =>
    String(request instanceof Request ? request.url : request);
  return {
    held,
    paths: () => [...held.keys()].map((url) => new URL(url).pathname).sort(),
    match: async (request: RequestInfo | URL) => held.get(key(request))?.clone(),
    put: async (request: RequestInfo | URL, response: Response) =>
      void held.set(key(request), response),
  };
}

/** The server with one build deployed. */
function server(build: string, missing: string[] = []) {
  const asked: Request[] = [];
  return {
    asked,
    fetch: async (request: Request) => {
      asked.push(request);
      const { pathname } = new URL(request.url);
      const answer = (body: string, status: number, headers: Record<string, string>) =>
        Object.defineProperty(new Response(body, { status, headers }), "type", { value: "basic" });
      if (missing.includes(pathname)) return answer("", 404, {});
      if (pathname.startsWith("/assets/"))
        return answer("code", 200, { "content-type": "text/javascript" });
      return answer(
        `<html><link href="/assets/styles-${build}.css"><script src="/assets/index-${build}.js">`,
        200,
        { "content-type": "text/html", "content-security-policy": "script-src 'nonce-x'" },
      );
    },
  };
}

const A = "AAAAAAAA";
const B = "BBBBBBBB";

describe("keeping the app for a start without a connection", () => {
  it("keeps the document with its headers, its files, and those the page had loaded", async () => {
    const [documents, assets] = [files(), files()];
    const { fetch, asked } = server(A);
    await keepApp(page(A), { documents, assets, origin: ORIGIN, fetch });
    expect(documents.paths()).toEqual(["/chat"]);
    expect(assets.paths()).toEqual([
      `/assets/chat-${A}.js`,
      `/assets/index-${A}.js`,
      `/assets/styles-${A}.css`,
    ]);
    const [document] = asked;
    // Asked as nobody: there is nothing of the person in it.
    expect(document?.credentials).toBe("omit");
    expect(document?.headers.get("accept-language")).toBe("ja");
    const kept = await documents.match(`${ORIGIN}/chat`);
    expect(kept?.headers.get("content-security-policy")).toBe("script-src 'nonce-x'");

    // The next visit has nothing to fetch; another language is another document.
    await keepApp(page(A), { documents, assets, origin: ORIGIN, fetch });
    expect(asked).toHaveLength(4);
    await keepApp(page(A, { language: "en" }), { documents, assets, origin: ORIGIN, fetch });
    expect(asked).toHaveLength(5);
  });

  it("leaves the build it has until the next one is complete", async () => {
    const [documents, assets] = [files(), files()];
    const entry = async () =>
      (await documents.match(`${ORIGIN}/chat`))?.headers.get("x-tokuly-entry");
    const into = { documents, assets, origin: ORIGIN };
    await keepApp(page(A), { ...into, fetch: server(A).fetch });
    // Deployed since; this page still runs the build before.
    await keepApp(page(A, { language: "en" }), { ...into, fetch: server(B).fetch });
    expect(await entry()).toBe(page(A).entry);
    // A file of the new build does not arrive.
    const broken = server(B, [`/assets/styles-${B}.css`]);
    await expect(keepApp(page(B), { ...into, fetch: broken.fetch })).rejects.toThrow();
    expect(await entry()).toBe(page(A).entry);
    await keepApp(page(B), { ...into, fetch: server(B).fetch });
    expect(await entry()).toBe(page(B).entry);
  });

  it("is for the pages that show what is kept", () => {
    for (const path of ["/map", "/chat", "/chat/c1", "/notes", "/notifications"])
      expect(opensKept(path), path).toBe(true);
    for (const path of ["/", "/me", "/friends", "/login", "/mapping", "/embed/watch/1", "/chats"])
      expect(opensKept(path), path).toBe(false);
  });

  describe("answering a page load", () => {
    beforeEach(() => {
      vi.resetModules();
      vi.stubGlobal("indexedDB", new IDBFactory());
    });
    afterEach(() => void vi.unstubAllGlobals());

    it("does so only while an account is kept", async () => {
      const documents = files();
      const into = { documents, assets: files(), origin: ORIGIN };
      await keepApp(page(A), { ...into, fetch: server(A).fetch });
      const { keptDb } = await import("../src/lib/kept-db");
      const shell = await import("./app-shell");
      expect(await shell.keptApp(documents, ORIGIN)).toBeUndefined();
      await (await keptDb()).put("kept", { sessionId: "s", text: "{}" }, "active");
      expect(await shell.keptApp(documents, ORIGIN)).toBeDefined();
      await (await keptDb()).clear("kept");
      expect(await shell.keptApp(documents, ORIGIN)).toBeUndefined();
      expect(await keptApp(files(), ORIGIN)).toBeUndefined();
    });
  });
});
