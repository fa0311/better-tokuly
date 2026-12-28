import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import PUBLISHED from "@tokuly/core/pages/published.json";
import { describe, expect, it } from "vitest";
import { isUuid } from "#/features/comments/address";
import { addressOf, routeTree } from "./route-tree";
import { SEARCH_PARSERS } from "./search-parsers";

const SRC = fileURLToPath(new URL("..", import.meta.url));

/**
 * Every address the server publishes is a page of the web. The server writes its list
 * (`tokuly_core::pages`) to `published.json`; an address that fails here has no page, or its page
 * does not read what the address says.
 */

/** The module an import of `file` names, when it is one of ours that is not a test. */
function imported(file: string, name: string): string | undefined {
  const base = name.startsWith("#/")
    ? join(SRC, name.slice(2))
    : name.startsWith(".")
      ? join(dirname(file), name)
      : undefined;
  if (!base) return undefined;
  return [`${base}.tsx`, `${base}.ts`, join(base, "index.ts"), join(base, "index.tsx")].find(
    existsSync,
  );
}

/** The feature a file belongs to (`features/shorts`). */
const areaOf = (file: string) => /features\/[^/]+/.exec(file)?.[0];

/** What a page has its comments from: the thread and its sheet, or the button that opens them. */
const COMMENTS = /"#\/features\/comments"|\bCommentAction\b/;

/**
 * Whether the page in `file` has the comments of its thing (`COMMENTS`): its screen takes them
 * itself, or a part of its own area that it shows does.
 */
function showsComments(file: string): boolean {
  const seen = new Set<string>();
  const next = [file];
  for (let at = next.pop(); at; at = next.pop()) {
    if (seen.has(at)) continue;
    seen.add(at);
    const source = readFileSync(at, "utf8");
    if (COMMENTS.test(source)) return true;
    for (const [, name = ""] of source.matchAll(/(?:from|import\() ?"([^"]+)"/g)) {
      const target = imported(at, name);
      if (target && (at === file || areaOf(target) === areaOf(at))) next.push(target);
    }
  }
  return false;
}

/** Published addresses without a page yet, each with the number of its issue. */
const KNOWN_GAPS: Record<string, number> = {};

const { ids } = await routeTree("published-pages-test");
/**
 * The pages, without the layouts around them: for an unknown address below a layout the router
 * answers with the layout (`/settings/nothing` "matches" `/settings`), whose page is its index.
 */
const PAGES = ids.filter((id) => !ids.some((other) => other !== id && other.startsWith(`${id}/`)));

const ROOT = createRootRoute();
const ROUTER = createRouter({
  routeTree: ROOT.addChildren(
    PAGES.map((id) => createRoute({ getParentRoute: () => ROOT, path: addressOf(id) })),
  ),
  history: createMemoryHistory(),
});

/** The page at an address and what its path says, or nothing when no page is the whole of it. */
function pageAt(address: string) {
  const [, params, page] = ROUTER.getMatchedRoutes(address.split("?")[0] ?? "");
  // `**`: what is left of the address after the route, for a match of its beginning only.
  return page && page.id !== ROOT.id && !("**" in params)
    ? { route: page.fullPath as string, params: { ...params } }
    : undefined;
}

/** The file of the route whose page is at `route`. */
function fileOf(route: string): string {
  const id = PAGES.find((page) => addressOf(page) === route) ?? "";
  const file = `${id.slice(1).replaceAll("/", ".").replace(/\.$/, ".index")}.tsx`;
  // The signed-in pages are in the folder of their layout.
  return join(SRC, "routes", file.replace(/^_app\./, "_app/"));
}

/** The page somebody is on in the end: that of `route`, or the one an address that moved leads to. */
function landsAt(route: string): string {
  const moved = /throw redirect\(\{\s*to: "([^"]+)"/.exec(readFileSync(fileOf(route), "utf8"));
  return moved?.[1] ?? route;
}

describe("every address the server publishes", () => {
  const known = (template: string) => template in KNOWN_GAPS;

  it.each(PUBLISHED.filter(({ template }) => !known(template)))(
    "$template is a page",
    ({ example }) => {
      expect(pageAt(example), `the web has no page at ${example}`).toBeDefined();
    },
  );

  it.each(PUBLISHED.filter(({ template, example }) => example.includes("?") && !known(template)))(
    "$template is read by its page, the query too",
    ({ example }) => {
      const said = Object.fromEntries(new URLSearchParams(example.split("?")[1]));
      const route = pageAt(example)?.route ?? "";
      const parse = SEARCH_PARSERS[route];
      expect(parse, `nothing in SEARCH_PARSERS reads the query of ${example}`).toBeDefined();
      expect(parse?.(said)).toMatchObject(said);
      expect(readFileSync(fileOf(route), "utf8")).toContain(`validateSearch: ${parse?.name},`);
    },
  );

  it.each(PUBLISHED.filter(({ atComment }) => atComment))(
    "$template opens at a comment",
    ({ example, atComment }) => {
      const page = pageAt(example);
      expect(pageAt(atComment ?? "")).toEqual(page);
      expect(isUuid(new URLSearchParams(atComment?.split("?")[1]).get("comment") ?? "")).toBe(true);
      // Every page reads `?comment=` in one place (`useCommentInAddress`): it has to show comments.
      expect(
        showsComments(fileOf(landsAt(page?.route ?? ""))),
        `${example} shows no comments`,
      ).toBe(true);
    },
  );

  it("has no gap on the list that is none", () => {
    const missing = PUBLISHED.filter(({ example }) => !pageAt(example)).map(
      (page) => page.template,
    );
    expect(Object.keys(KNOWN_GAPS).filter((template) => !missing.includes(template))).toEqual([]);
  });
});

describe("the comments of a page", () => {
  it("are not found where a page has none", () => {
    for (const route of ["/settings/security", "/notes/drafts", "/wallet", "/ask/polls"])
      expect(showsComments(fileOf(route)), route).toBe(false);
  });
});

describe("the match", () => {
  it("is of the whole address, not of a layout around it", () => {
    expect(pageAt("/settings")?.route).toBe("/settings");
    expect(pageAt("/settings/developer/tokens")).toBeUndefined();
    expect(pageAt("/apps/abc")).toBeUndefined();
  });

  it("reads what the server escaped back to what it was", () => {
    // What `pages::notes_tag("春")` and its neighbours write (`what_a_page_takes_is_escaped`).
    expect(pageAt("/notes/tags/%E6%98%A5")?.params).toEqual({ tag: "春" });
    expect(pageAt("/shorts/tags/%E6%98%A5")?.params).toEqual({ tag: "春" });
    expect(pageAt("/fediverse/@bob@xn--w8j2f.com")?.params).toEqual({
      address: "@bob@xn--w8j2f.com",
    });
  });
});
