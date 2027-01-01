// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, geo, video } from "@tokuly/api";
import { videoChoice } from "@tokuly/core/video";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import i18n from "#/lib/i18n";
import { useSessionStore } from "#/stores/session";
import { NewPartyFields } from "./party-form";

const calls = vi.hoisted(() => [] as [string, Record<string, unknown>][]);
const answers = vi.hoisted(() => ({}) as Record<string, () => unknown>);
const went = vi.hoisted(() => vi.fn());
vi.mock("#/lib/api", async (original) => {
  const client = new Proxy(
    {},
    {
      get: (_target, method: string) => async (request: Record<string, unknown>) => {
        calls.push([method, request]);
        const answer = answers[method];
        if (!answer) throw new Error(`unexpected ${method}`);
        return answer();
      },
    },
  );
  return {
    ...(await original<object>()),
    api: () => ({ service: () => client }),
    accountClient: () => client,
  };
});
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<object>()),
  useNavigate: () => went,
}));
vi.mock("#/features/map/own-location", () => ({ reportFreshFix: async () => {} }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLDivElement;
let root: Root;
let sharePostsOnMap: boolean;
beforeEach(async () => {
  calls.length = 0;
  went.mockClear();
  sharePostsOnMap = true;
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s1", me: {} } as never });
  await i18n.changeLanguage("ja");
  Object.assign(answers, {
    getSettings: () => ({ settings: { privacy: { sharePostsOnMap } } }),
    getMyLocation: () => ({ postedPlace: geo.PostedPlace.READY }),
    createParty: () => ({
      session: create(video.PartySessionSchema, { party: { code: "abc" } }),
    }),
  });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const settled = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));
const open = async () => {
  const picked = videoChoice(create(video.VideoSummarySchema, { id: "v1", title: "夏祭り" }));
  act(() =>
    root.render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <NewPartyFields of={{ video: picked, position: () => 0 }} onDone={() => {}} />
      </QueryClientProvider>,
    ),
  );
  await settled();
};
const line = () => host.querySelector<HTMLElement>('[data-testid="on-the-map"]');
const onMap = () => line()!.querySelector<HTMLButtonElement>('[role="switch"]')!;
const begin = async () => {
  act(() => host.querySelector<HTMLButtonElement>('[data-testid="party-start"]')!.click());
  await settled();
  expect(went).toHaveBeenCalledWith({ to: "/party/$partyId", params: { partyId: "abc" } });
  return calls.find(([method]) => method === "createParty")?.[1];
};

it("starts a watch party where its host is, and says so in the last line above the button", async () => {
  await open();
  await vi.waitFor(() => expect(onMap().getAttribute("aria-checked")).toBe("true"));
  expect(line()!.nextElementSibling).toBe(host.querySelector('[data-testid="party-start"]'));
  expect(await begin()).toMatchObject({ videoId: "v1", onMap: true });
});

it("keeps the party off the map when its host switches that off", async () => {
  await open();
  await vi.waitFor(() => expect(onMap().getAttribute("aria-checked")).toBe("true"));
  act(() => onMap().click());
  expect(await begin()).toMatchObject({ onMap: false });
});

it("offers no map while the setting is off", async () => {
  sharePostsOnMap = false;
  await open();
  expect(line()).toBeNull();
  expect(await begin()).toMatchObject({ onMap: false });
});
