// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, identity } from "@tokuly/api";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { COLORS_STYLE_ID } from "#/lib/appearance";

type Light = Record<string, string>;

const settingsWith = (light: Light) =>
  create(identity.SettingsSchema, { appearance: { customColors: { light } } });

/** What the account has, and the saves the server has not answered. */
let account: Light;
let saves: { light: Light; take(): void; refuse(): void }[];
/** The colours of every draw of the editor's preview, in order. */
let drawn: Record<string, string>[];

vi.mock("#/lib/api", () => ({
  api: () => ({
    session: { state: { status: "signedIn", sessionId: "s1" } },
    service: () => ({}),
  }),
  authClient: () => ({}),
  accountClient: () => ({
    getSettings: async () =>
      create(identity.GetSettingsResponseSchema, { settings: settingsWith(account) }),
    updateSettings: (request: identity.UpdateSettingsRequest) => {
      const light = { ...request.appearanceChange?.customColors?.light };
      return new Promise((resolve, reject) => {
        saves.push({
          light,
          take: () => {
            account = light;
            resolve(
              create(identity.UpdateSettingsResponseSchema, { settings: settingsWith(light) }),
            );
          },
          refuse: () => reject(new Error("no connection")),
        });
      });
    },
  }),
}));
vi.mock("#/stores/session", () => ({
  useMe: () => ({ user: { id: "u1" } }),
  useGuest: () => false,
}));
vi.mock("#/lib/use-translation", async () => {
  const { default: i18n } = await import("#/lib/i18n");
  return { useTranslation: () => ({ t: (key: string) => key, i18n }) };
});
vi.mock("../shell/settings-page", () => ({
  SettingsPage: ({ children }: { children: ReactNode }) => children,
  Group: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("./theme-preview", () => ({
  ThemePreview: ({ theme }: { theme: Record<string, string> }) => {
    drawn.push(theme);
    return null;
  },
}));

const { ThemeEditorScreen } = await import("./theme-editor-screen");
const { default: SettingsBackground } = await import("../background");
const { useThemeDraft } = await import("./theme-draft");
const { keys } = await import("../data");

Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  // jsdom has no layout.
  ResizeObserver: class {
    observe() {}
    disconnect() {}
  },
});
window.matchMedia = () => new EventTarget() as MediaQueryList;

const PALE = "#d0d0d0";
const DARK = "#5d5778";

let root: Root;
let host: HTMLDivElement;
let queryClient: QueryClient;
const show = (editor: boolean) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <SettingsBackground />
        {editor && <ThemeEditorScreen />}
      </QueryClientProvider>,
    ),
  );

beforeEach(async () => {
  vi.useFakeTimers();
  saves = [];
  drawn = [];
  account = { "ink-soft": PALE, surface: DARK };
  queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queryClient.setQueryData(keys.settings, settingsWith(account));
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await show(true);
});
afterEach(async () => {
  act(() => root.unmount());
  // Saves run one after another, across tests too: none is left waiting for its answer.
  for (let turn = 0; turn < 3; turn++) {
    await wait(0);
    for (const save of saves) save.take();
  }
  host.remove();
  vi.useRealTimers();
});

/** Presses a token's way back to the theme's own colour; from here on only draws after it count. */
function takeBack(name: string) {
  drawn = [];
  act(() => host.querySelector<HTMLButtonElement>(`[data-token="${name}"] button`)?.click());
}
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const cached = () => ({
  ...queryClient.getQueryData<identity.Settings>(keys.settings)?.appearance?.customColors?.light,
});
/** Steps to the moment the save starts, and not a timer further: what the settings tell is not drawn yet. */
function untilSaving() {
  const before = JSON.stringify(cached());
  while (JSON.stringify(cached()) === before) act(() => void vi.advanceTimersToNextTimer());
}
/** Every draw since the last change had none of the colours taken back. */
function neverDrew(...colors: string[]) {
  expect(drawn.length).toBeGreaterThan(0);
  for (const theme of drawn)
    for (const [token, color] of [
      ["ink-soft", PALE],
      ["surface", DARK],
    ] as const)
      if (colors.includes(token)) expect(theme[token]).not.toBe(color);
}
const appLook = () => document.getElementById(COLORS_STYLE_ID)?.textContent ?? "";

const NEXT_CHANGE: [string, () => Promise<void> | void][] = [
  ["before the save starts", () => wait(200)],
  ["in the draw the save starts with", untilSaving],
  ["while the save is on its way", () => wait(1000)],
  [
    "in the draw after the save ends",
    async () => {
      await wait(1000);
      // Answered, and only what waits on the answer has run: no timer, so nothing the settings tell.
      await act(async () => saves[0]?.take());
    },
  ],
];

it.each(NEXT_CHANGE)(
  "a colour taken back stays so when the next is changed %s",
  async (_, moment) => {
    takeBack("ink-soft");
    await moment();
    neverDrew("ink-soft");
    takeBack("surface");
    neverDrew("ink-soft", "surface");
    // Every save is answered as it comes, each some draws after the one before.
    for (let turn = 0; turn < 4; turn++) {
      await wait(1000);
      for (const save of saves) await act(async () => save.take());
    }
    neverDrew("ink-soft", "surface");
    expect(saves.at(-1)?.light).toEqual({});
    for (const { light } of saves) expect(light["ink-soft"]).toBeUndefined();
    expect(cached()).toEqual({});
    // Saved, the account's own are what is edited again.
    expect(useThemeDraft.getState().custom).toBeNull();
  },
);

it("a change the server refuses stays in the editor and in the app, and goes with the next", async () => {
  takeBack("ink-soft");
  await wait(1000);
  await act(async () => saves[0]?.refuse());
  await wait(1000);
  expect(cached()).toEqual({ "ink-soft": PALE, surface: DARK });
  neverDrew("ink-soft");
  expect(appLook()).toContain(`--surface:${DARK}`);
  expect(appLook()).not.toContain(`--ink-soft:${PALE}`);

  takeBack("surface");
  await wait(1000);
  neverDrew("ink-soft", "surface");
  expect(saves[1]?.light).toEqual({});
});

it("a refused change is sent once more on leaving, and what the account has shows if that fails too", async () => {
  takeBack("ink-soft");
  await wait(1000);
  await act(async () => saves[0]?.refuse());
  await wait(1000);
  await show(false);
  await wait(1000);
  expect(saves[1]?.light).toEqual({ surface: DARK });
  expect(appLook()).not.toContain(`--ink-soft:${PALE}`);
  await act(async () => saves[1]?.refuse());
  await wait(1000);
  expect(appLook()).toContain(`--ink-soft:${PALE}`);
});

it("leaving sends a change once: not again while it is on its way", async () => {
  takeBack("ink-soft");
  await show(false);
  await wait(1000);
  expect(saves.map(({ light }) => light)).toEqual([{ surface: DARK }]);
  await act(async () => saves[0]?.take());

  await show(true);
  takeBack("surface");
  await wait(1000);
  await show(false);
  await wait(1000);
  expect(saves).toHaveLength(2);
});
