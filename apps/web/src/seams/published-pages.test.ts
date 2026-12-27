import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import PUBLISHED from "@tokuly/core/pages/published.json";
import { describe, expect, it } from "vitest";
import { addressOf, routeTree } from "./route-tree";
import { SEARCH_PARSERS } from "./search-parsers";

/**
 * Every address the server publishes is a page of the web. The server writes its list
 * (`tokuly_core::pages`) to `published.json`; an address that fails here has no page, or its page
 * does not read what the address says.
 */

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

/** The code of the route whose page is at `route`. */
function sourceOf(route: string): string {
  const id = PAGES.find((page) => addressOf(page) === route) ?? "";
  const file = `${id.slice(1).replaceAll("/", ".").replace(/\.$/, ".index")}.tsx`;
  // The signed-in pages are in the folder of their layout.
  const path = `../routes/${file.replace(/^_app\./, "_app/")}`;
  return readFileSync(fileURLToPath(new URL(path, import.meta.url)), "utf8");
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
      expect(sourceOf(route)).toContain(`validateSearch: ${parse?.name},`);
    },
  );

  it("has no gap on the list that is none", () => {
    const missing = PUBLISHED.filter(({ example }) => !pageAt(example)).map(
      (page) => page.template,
    );
    expect(Object.keys(KNOWN_GAPS).filter((template) => !missing.includes(template))).toEqual([]);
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
