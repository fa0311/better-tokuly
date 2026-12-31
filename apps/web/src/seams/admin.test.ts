import { expect, it } from "vitest";
import { ADMIN_SECTIONS, openSection } from "./admin";
import { addressOf, routeTree } from "./route-tree";

const PAGES = (await routeTree("admin-test")).ids
  .filter((id) => id.startsWith("/_app/admin/"))
  .map(addressOf);

/** The console asks for a role by the section of the page (`ConsoleLayout`): a page of none would ask for nothing. */
it("every page of the console belongs to a section", () => {
  expect(PAGES.length).toBeGreaterThan(20);
  expect(PAGES.filter((page) => !openSection(page))).toEqual([]);
});

it("the page of a section is its own, not that of one its address starts like", () => {
  for (const section of ADMIN_SECTIONS) {
    expect(openSection(section.to)?.id).toBe(section.id);
    expect(openSection(`${section.to}/`)?.id).toBe(section.id);
  }
  expect(openSection("/admin/moderation/log")?.id).toBe("moderation");
  expect(openSection("/admin/nothing")).toBeUndefined();
});
