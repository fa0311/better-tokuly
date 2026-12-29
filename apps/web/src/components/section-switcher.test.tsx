// @vitest-environment jsdom
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { type SectionParent, SUB_PAGES } from "@tokuly/core/navigation";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createI18n } from "#/lib/i18n";
import { SectionSwitcher } from "./section-switcher";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
vi.mock("#/lib/viewer", () => ({ useViewer: () => ({}) }));

const ja = createI18n("ja");
let host: HTMLDivElement;
let done: () => void;

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("scrollTo", () => {});
  host = document.body.appendChild(document.createElement("div"));
});
afterEach(async () => {
  await act(async () => done());
  host.remove();
  vi.unstubAllGlobals();
});

/** The addresses the row of `parent` marks with `at` open. */
async function marked(parent: SectionParent, at: string, path?: string) {
  const rootRoute = createRootRoute({
    component: () => <SectionSwitcher parent={parent} path={path} />,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      createRoute({ getParentRoute: () => rootRoute, path: "$", component: () => null }),
    ]),
    history: createMemoryHistory({ initialEntries: [at] }),
  });
  const root = createRoot(host);
  done = () => root.unmount();
  await act(async () => {
    root.render(
      <I18nextProvider i18n={ja}>
        <RouterProvider router={router as never} />
      </I18nextProvider>,
    );
    await router.load();
  });
  return [...host.querySelectorAll('[aria-current="page"]')].map((link) =>
    link.getAttribute("href"),
  );
}

const pages = Object.entries(SUB_PAGES).flatMap(([parent, all = []]) =>
  // A row is there from two pages on.
  all.length < 2 ? [] : all.map(({ path }) => ({ parent: parent as SectionParent, path })),
);

it.each(pages)("$parent marks $path alone, on it and below it", async ({ parent, path }) => {
  expect(await marked(parent, path)).toEqual([path]);
  await act(async () => done());
  expect(await marked(parent, `${path}/below`)).toEqual([path]);
});

it("marks the layer the map shows, not the map whose address it has", async () => {
  expect(await marked("map", "/map", "/footprints")).toEqual(["/footprints"]);
});
