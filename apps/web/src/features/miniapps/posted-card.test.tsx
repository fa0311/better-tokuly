// @vitest-environment jsdom
import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { create } from "@tokuly/api";
import { type MiniAppPlace, postedCard } from "@tokuly/core/miniapps";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createI18n } from "#/lib/i18n";
import { dev } from "./api";
// The card loads this when it is first shown. Here it is loaded before the tests: how long that takes is the
// machine's, and no test's time to wait.
import "./link-card";
import { PostedMiniAppCard } from "./posted-card";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const service = vi.hoisted(() => ({ getMiniApp: async (): Promise<unknown> => ({}) }));
vi.mock("#/lib/api", () => ({ api: () => ({ service: () => service }) }));

const ID = "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b";
const card = postedCard(
  {
    title: "カラオケ",
    text: "3/3（水）",
    path: "/?d=1",
    buttons: [
      { label: "行ける", path: "/?d=1&a=2" },
      { label: "行けない", path: "/?d=1&a=0" },
    ],
  },
  ID,
);
const ja = createI18n("ja");
let root: Root;
let host: HTMLDivElement;

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

async function show(place?: MiniAppPlace) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <PostedMiniAppCard card={card} place={place} />,
    }),
    history: createMemoryHistory({ initialEntries: ["/g/neko/t/1"] }),
  });
  await act(async () =>
    root.render(
      <I18nextProvider i18n={ja}>
        <QueryClientProvider
          client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
        >
          <RouterProvider router={router} />
        </QueryClientProvider>
      </I18nextProvider>,
    ),
  );
}
const face = () => host.querySelector("[data-testid=mini-app-posted-card]");
const state = () => face()?.getAttribute("data-state");
const until = (check: () => void) =>
  vi.waitFor(
    async () => {
      await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
      check();
    },
    { timeout: 3_000 },
  );
/** The room of the buttons: there from the start, in sight only for whoever may press them. */
const buttons = () => {
  const box = face()?.querySelector(".grid.gap-2");
  return {
    seen: box?.classList.contains("invisible") === false,
    all: [...(box?.querySelectorAll("a") ?? [])].map((link) => [
      link.textContent,
      link.getAttribute("href"),
    ]),
  };
};

it("has its words and the room of its buttons at once, and the buttons when the mini app may be opened", async () => {
  let answer: (value: unknown) => void = () => undefined;
  service.getMiniApp = () =>
    new Promise((resolve) => {
      answer = resolve;
    });
  await show({ kind: "conversation", id: "c1" });
  await until(() => expect(buttons().all).toHaveLength(2));
  expect(state()).toBe("reading");
  expect(face()?.textContent).toContain("カラオケ3/3（水）");
  expect(buttons().seen).toBe(false);
  await act(async () =>
    answer({
      miniApp: create(dev.MiniAppSchema, {
        appId: ID,
        name: "日程調整",
        origin: "https://dates.example",
      }),
    }),
  );
  await until(() => expect(state()).toBe("open"));
  const to = (path: string) =>
    `/miniapps/${ID}?p=${encodeURIComponent(path)}&c=c1&o=https%3A%2F%2Fdates.example`;
  expect(buttons()).toEqual({
    seen: true,
    all: [
      ["行ける", to("/?d=1&a=2")],
      ["行けない", to("/?d=1&a=0")],
    ],
  });
  expect(face()?.querySelector("a")?.getAttribute("href")).toBe(to("/?d=1"));
});

it("opens in a thread with the thread as its place, and the page to come back to", async () => {
  service.getMiniApp = async () => ({
    miniApp: create(dev.MiniAppSchema, {
      appId: ID,
      name: "日程調整",
      origin: "https://d.example",
    }),
  });
  await show({ kind: "thread", id: "t1" });
  await until(() => expect(state()).toBe("open"));
  expect(buttons().all[0]?.[1]).toBe(
    `/miniapps/${ID}?p=${encodeURIComponent("/?d=1&a=2")}&t=t1&b=%2Fg%2Fneko%2Ft%2F1&o=https%3A%2F%2Fd.example`,
  );
});

it("keeps its words and says so in the buttons' place where the viewer may not open the mini app", async () => {
  service.getMiniApp = async () => {
    throw new ConnectError("no", Code.NotFound);
  };
  await show();
  await until(() => expect(state()).toBe("closed"));
  expect(face()?.textContent).toContain("カラオケ");
  expect(face()?.textContent).toContain("このミニアプリは開けないよ");
  expect(buttons().seen).toBe(false);
  expect(buttons().all).toHaveLength(2);
});
