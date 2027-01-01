// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { common, create, geo, video } from "@tokuly/api";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import i18n from "#/lib/i18n";
import { useSessionStore } from "#/stores/session";
import { PublishDialog } from "./publish-dialog";

const calls = vi.hoisted(() => [] as [string, Record<string, unknown>][]);
const answers = vi.hoisted(() => ({}) as Record<string, () => unknown>);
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
vi.mock("#/features/map/own-location", () => ({ reportFreshFix: async () => {} }));
vi.mock("sonner", () => ({ toast: { success: () => {}, error: () => {} } }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const { VideoOrigin, VideoStatus } = video;

let host: HTMLDivElement;
let root: Root;
beforeEach(async () => {
  calls.length = 0;
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s1", me: {} } as never });
  // jsdom has no layout: nothing is measured, nothing changes its size.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Range.prototype.getBoundingClientRect = () => new DOMRect();
  await i18n.changeLanguage("ja");
  Object.assign(answers, {
    getSettings: () => ({ settings: { privacy: { sharePostsOnMap: true } } }),
    // They have no position now.
    getMyLocation: () => ({ postedPlace: geo.PostedPlace.NO_POSITION }),
    getVideo: () => ({
      video: create(video.VideoSchema, {
        summary: { id: "v1", shortId: "s1" },
        studio: { originId: "live-1" },
      }),
    }),
    batchGetEngagement: () => ({ engagements: [{ whereId: "w1" }] }),
    publishVideo: () => ({ video: undefined }),
  });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

const settled = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));
const open = async (origin: video.VideoOrigin) => {
  act(() =>
    root.render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <PublishDialog
          open
          onOpenChange={() => {}}
          summary={create(video.VideoSummarySchema, {
            id: "v1",
            shortId: "s1",
            status: VideoStatus.DRAFT,
            origin,
          })}
          visibility={common.Visibility.FRIENDS}
          onPublished={() => {}}
        />
      </QueryClientProvider>,
    ),
  );
  await settled();
};
const line = () => document.querySelector<HTMLElement>('[data-testid="on-the-map"]')!;
const onMapSwitch = () => line().querySelector<HTMLButtonElement>('[role="switch"]')!;
/** The hint that is seen: the others only keep their room. */
const reads = (text: string) =>
  vi.waitFor(async () => {
    await settled();
    expect(line().classList.contains("invisible")).toBe(false);
    const seen = [...line().querySelectorAll("span:not([aria-hidden]):not(:has(span))")];
    expect(seen.map((part) => part.textContent)).toContain(text);
  });
const later = async () => {
  const tab = [...document.querySelectorAll<HTMLElement>('[role="tab"]')].at(-1)!;
  act(() => {
    tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
    tab.click();
  });
  await settled();
};
const publish = async () => {
  act(() => {
    document
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  await settled();
  return calls.find(([method]) => method === "publishVideo")?.[1];
};

it("puts the recording of a live where the live was, also when it goes out later", async () => {
  await open(VideoOrigin.LIVE_ARCHIVE);
  await later();
  await reads("これが見えるともだちに、配信の場所も見えるよ");
  expect(calls.find(([method]) => method === "batchGetEngagement")?.[1]).toMatchObject({
    subjects: [{ id: "live-1" }],
  });
  expect(onMapSwitch().getAttribute("aria-checked")).toBe("true");
  expect(await publish()).toMatchObject({ onMap: true, publishAt: expect.anything() });
});

it("leaves an uploaded video without a place when it goes out later", async () => {
  await open(VideoOrigin.UPLOAD);
  expect(calls.some(([method]) => method === "batchGetEngagement")).toBe(false);
  await later();
  await reads("あとで公開するものにはつかないよ");
  expect(onMapSwitch().getAttribute("aria-checked")).toBe("false");
  expect(await publish()).toMatchObject({ onMap: false, publishAt: expect.anything() });
});
