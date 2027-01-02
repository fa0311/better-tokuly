// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { common, create, fromDate, moments, notes } from "@tokuly/api";
import { vlogReels } from "@tokuly/core/moments";
import { storyPosts } from "@tokuly/core/stories";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { StoryViewer } from "./viewer";
import { openStoryViewer, useStoryViewer } from "./viewer-store";

let confirm: () => Promise<void> = async () => {};
let linkRead = true;
const viewed = vi.hoisted(() => vi.fn(async () => ({})));
const momentViewed = vi.hoisted(() => vi.fn(async () => ({})));
const vlogViewed = vi.hoisted(() => vi.fn(async () => ({})));

vi.mock("#/features/emoji", () => ({
  EmojiText: ({ text }: { text: string }) => text,
  recordEmojiUse: vi.fn(),
}));
vi.mock("#/features/emoji/quick", () => ({ useQuickEmoji: () => [] }));
vi.mock("#/features/engagement", () => ({
  EmojiPicker: () => null,
  LinkCard: ({ url, onLeave }: { url: string; onLeave(): void }) => (
    <button type="button" onClick={onLeave}>
      {url}
    </button>
  ),
  ReportDialog: () => null,
  useBurst: () => ({ fire: vi.fn(), burst: null }),
  useShareEntries: () => ({ actions: [], sheets: null, isOpen: false }),
  useShowOnMap: () => [],
}));
vi.mock("#/features/engagement/link-target", () => ({
  useLinkTarget: () => ({ isPending: !linkRead }),
}));
vi.mock("#/features/map/data", () => ({ useFriendsById: () => ({}) }));
vi.mock("#/features/moments/api", () => ({
  momentClient: () => ({ markMomentViewed: momentViewed }),
  vlogClient: () => ({ markVlogViewed: vlogViewed }),
  useToday: () => ({ data: undefined }),
}));
vi.mock("#/features/moments/moment-card", () => ({ HowToUnlock: () => "unlock" }));
vi.mock("#/components/identity", () => ({
  useHandleOf: () => () => "",
  useNameOf: () => () => "",
  useNewest: () => (who: unknown) => who,
  UserLink: () => null,
  UserName: () => null,
}));
vi.mock("#/components/ui/sheet", () => ({
  Sheet: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SheetClose: () => null,
}));
let menuOpens: (open: boolean) => void;
vi.mock("#/components/ui/menu", () => ({
  Menu: ({ onOpenChange }: { onOpenChange(open: boolean): void }) => {
    menuOpens = onOpenChange;
    return null;
  },
}));
vi.mock("#/components/ui/confirm", () => ({
  ConfirmDialog: ({ title, send }: { title: string; send(): Promise<void> }) => {
    if (title === "viewer.deleteTitle") confirm = send;
    return null;
  },
}));
vi.mock("./highlights", () => ({
  HighlightEditor: () => null,
  HighlightPicker: () => null,
  useDeleteHighlight: () => vi.fn(),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  useRouterState: ({ select }: { select(state: object): unknown }) => {
    const location = { state: { __TSR_key: "here" } };
    return select({ location, resolvedLocation: location });
  },
}));
vi.mock("#/lib/toast-room", () => ({
  useStandsOnBottom: () => null,
  useTakesRoom: () => null,
}));
vi.mock("./viewers", () => ({ ViewersDialog: () => null }));
vi.mock("./api", () => ({
  removeStory: vi.fn(),
  storyClient: () => ({ deleteStory: async () => ({}), markStoryViewed: viewed }),
  storyKeys: { viewers: () => ["viewers"] },
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "ja", t: (key: string) => key },
  }),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/** What each test draws goes with it: a viewer left from one before runs its own clock, and closes the next one's. */
const roots: Root[] = [];
function drawnIn(...at: Parameters<typeof createRoot>): Root {
  const root = createRoot(...at);
  roots.push(root);
  return root;
}
afterEach(() =>
  act(async () => {
    for (const root of roots.splice(0)) root.unmount();
  }),
);
window.matchMedia = vi.fn(() => ({ matches: true })) as never;

it("closes when the last story it shows is deleted from it", async () => {
  const reel = {
    user: create(common.UserSummarySchema, { id: "me" }),
    posts: storyPosts([
      create(notes.StorySchema, { id: "s", items: [{ content: { case: "media", value: {} } }] }),
    ]),
  };
  openStoryViewer([reel]);
  const failed = vi.fn();
  const root = drawnIn(document.createElement("div"), { onUncaughtError: failed });
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <StoryViewer reels={[reel]} startReel={0} />
      </QueryClientProvider>,
    ),
  );
  expect(failed).not.toHaveBeenCalled();
  await act(async () => confirm());
  expect(failed.mock.calls.map(([error]) => String(error))).toEqual([]);
  expect(useStoryViewer.getState().reels).toBeNull();
});

it("shows a thing as its card, counts it once the card is read, and closes as it is opened", async () => {
  const url = "https://tokuly.test/notes/1";
  const reel = {
    user: create(common.UserSummarySchema, { id: "friend" }),
    posts: storyPosts([
      create(notes.StorySchema, {
        id: "t",
        items: [{ content: { case: "thingUrl", value: url }, caption: "みて！" }],
      }),
    ]),
  };
  openStoryViewer([reel]);
  const page = document.createElement("div");
  const root = drawnIn(page);
  const draw = (reels: (typeof reel)[]) =>
    act(async () =>
      root.render(
        <QueryClientProvider client={new QueryClient()}>
          <StoryViewer reels={reels} startReel={0} />
        </QueryClientProvider>,
      ),
    );
  viewed.mockClear();
  linkRead = false;
  await draw([reel]);
  expect(viewed).not.toHaveBeenCalled();
  linkRead = true;
  await draw([reel]);
  expect(viewed).toHaveBeenCalledWith({ storyId: "t" });
  const card = page.querySelector<HTMLButtonElement>("[data-testid=story-thing] button");
  expect(card?.textContent).toBe(url);
  await act(async () => card?.click());
  expect(useStoryViewer.getState().reels).toBeNull();
});

it("plays a moment: a locked one says how to unlock it and does not count, an open one does", async () => {
  const day = (locked: boolean) => {
    const moment = create(moments.MomentSchema, {
      id: "m",
      locked,
      caption: locked ? "" : "放課後",
    });
    return {
      user: create(common.UserSummarySchema, { id: "friend" }),
      posts: [{ kind: "moment" as const, moment }],
    };
  };
  const page = document.createElement("div");
  const show = (locked: boolean) =>
    act(async () =>
      drawnIn(page.appendChild(document.createElement("div"))).render(
        <QueryClientProvider client={new QueryClient()}>
          <StoryViewer reels={[day(locked)]} startReel={0} />
        </QueryClientProvider>,
      ),
    );
  await show(true);
  expect(page.textContent).toContain("unlock");
  expect(page.querySelector("[data-testid=viewer-page]")).toBeNull();
  expect(momentViewed).not.toHaveBeenCalled();
  page.replaceChildren();
  await show(false);
  expect(page.textContent).toContain("放課後");
  expect(page.querySelector("a")?.getAttribute("href")).toBe("/moments/$momentId");
  expect(momentViewed).toHaveBeenCalledWith({ momentId: "m" });
});

it("counts neither the time the page stood still nor the time its menu is open as time a photo was watched", async () => {
  // Motion is on: a photo or a card runs on the clock.
  vi.mocked(window.matchMedia).mockReturnValue({ matches: false } as never);
  const frames: FrameRequestCallback[] = [];
  const onFrame = vi.spyOn(window, "requestAnimationFrame").mockImplementation((frame) => {
    frames.push(frame);
    return frames.length;
  });
  let now = 0;
  const clock = vi.spyOn(performance, "now").mockImplementation(() => now);
  const after = (milliseconds: number) =>
    act(async () => {
      now += milliseconds;
      for (const frame of frames.splice(0)) frame(now);
    });
  const reel = {
    user: create(common.UserSummarySchema, { id: "friend" }),
    posts: storyPosts([
      create(notes.StorySchema, {
        id: "c",
        items: [{ content: { case: "thingUrl", value: "https://tokuly.test/notes/1" } }],
      }),
    ]),
  };
  openStoryViewer([reel]);
  await act(async () =>
    drawnIn(document.createElement("div")).render(
      <QueryClientProvider client={new QueryClient()}>
        <StoryViewer reels={[reel]} startReel={0} />
      </QueryClientProvider>,
    ),
  );
  await after(16);
  await after(20_000);
  expect(useStoryViewer.getState().reels).not.toBeNull();
  await act(async () => menuOpens(true));
  for (let read = 0; read < 10_000; read += 50) await after(50);
  expect(useStoryViewer.getState().reels).not.toBeNull();
  await act(async () => menuOpens(false));
  for (let watched = 0; watched < 5000; watched += 50) await after(50);
  expect(useStoryViewer.getState().reels).toBeNull();
  onFrame.mockRestore();
  clock.mockRestore();
});

it("begins the bar of each piece from nothing, on the way on and on the way back", async () => {
  const frames: FrameRequestCallback[] = [];
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    frames[id - 1] = () => {};
  });
  const card = (name: string) => ({
    content: { case: "thingUrl" as const, value: `https://tokuly.test/notes/${name}` },
  });
  const reel = {
    user: create(common.UserSummarySchema, { id: "friend" }),
    posts: storyPosts([create(notes.StorySchema, { id: "two", items: [card("1"), card("2")] })]),
  };
  openStoryViewer([reel]);
  const page = document.createElement("div");
  document.body.append(page);
  const root = drawnIn(page);
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <StoryViewer reels={[reel]} startReel={0} />
      </QueryClientProvider>,
    ),
  );
  const press = (key: string) =>
    act(async () => {
      for (const type of ["keydown", "keyup"])
        document.dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true }));
    });
  /** How full each bar is, as drawn. */
  const bars = () =>
    [...page.querySelectorAll<HTMLElement>("[role=progressbar] > span")].map((bar) => {
      const fill = bar.firstElementChild as HTMLElement | null;
      return fill ? Number(/scaleX\((.*)\)/.exec(fill.style.transform)?.[1] ?? 1) : 0;
    });
  const runs = () => {
    for (const frame of frames.splice(0)) frame(performance.now() + 1000);
  };

  expect(bars()).toEqual([0, 0]);
  runs();
  expect(bars()).toEqual([expect.closeTo(0.02), 0]);
  await press("ArrowRight");
  expect(bars()).toEqual([1, 0]);
  runs();
  expect(bars()).toEqual([1, expect.closeTo(0.02)]);
  await press("ArrowLeft");
  expect(bars()).toEqual([0, 0]);
  page.remove();
  vi.unstubAllGlobals();
});

it("plays vlogs person by person with the time of each on it, the next one loaded under the one that plays", async () => {
  const vlog = (id: string, author: string, hour: number, rest: object = {}) =>
    create(moments.VlogSchema, {
      id,
      author: { id: author },
      video: { mp4Url: `/media/${id}.mp4`, hlsUrl: `/media/${id}/main.m3u8` },
      date: "2027-01-02",
      hour,
      postedAt: fromDate(new Date(2027, 0, 2, hour, 32)),
      ...rest,
    });
  const asked: string[] = [];
  const named = (film: HTMLVideoElement) => /media\/(\w+)\./.exec(film.src)?.[1] ?? "";
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async function (
    this: HTMLMediaElement,
  ) {
    asked.push(named(this as HTMLVideoElement));
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue();
  // The newest first, as a list has them.
  const { reels, start, from } = vlogReels(
    [
      vlog("late", "aoi", 18),
      vlog("hers", "mei", 12),
      vlog("early", "aoi", 9, { caption: "朝だよ", where: { placeName: "渋谷駅" } }),
    ],
    "early",
  );
  openStoryViewer(reels, { reelIndex: start, postId: from });
  const page = document.createElement("div");
  document.body.append(page);
  await act(async () =>
    drawnIn(page).render(
      <QueryClientProvider client={new QueryClient()}>
        <StoryViewer reels={reels} startReel={start} startPostId={from} />
      </QueryClientProvider>,
    ),
  );
  const films = () =>
    [...page.querySelectorAll("video")].map((film) => [
      named(film),
      film.closest(".invisible") ? "waits" : "plays",
    ]);
  const stamp = () => page.querySelector("[data-testid=vlog-stamp]")?.textContent;
  const canPlay = (at: number) =>
    act(async () => page.querySelectorAll("video")[at]?.dispatchEvent(new Event("canplay")));
  const press = (key: string) =>
    act(async () => {
      for (const type of ["keydown", "keyup"])
        document.dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true }));
    });

  expect(stamp()).toBe("1月2日(土)9:32渋谷駅");
  expect(films()).toEqual([
    ["early", "plays"],
    ["late", "waits"],
  ]);
  // Asked before it can play: a stream that does not begin at 0 is taken up only then.
  expect(asked).toEqual(["early"]);
  // The one that waits says nothing of the one that plays.
  await canPlay(1);
  expect(vlogViewed).not.toHaveBeenCalled();
  await canPlay(0);
  expect(vlogViewed.mock.calls).toEqual([[{ vlogId: "early" }]]);

  // It was ready by then: it is watched at once, and the next friend's waits.
  const next = page.querySelectorAll("video")[1];
  expect(new Set(asked)).toEqual(new Set(["early"]));
  await press("ArrowRight");
  expect(asked.at(-1)).toBe("late");
  expect(page.querySelector("video")).toBe(next);
  expect(stamp()).toBe("1月2日(土)18:32");
  expect(films()).toEqual([
    ["late", "plays"],
    ["hers", "waits"],
  ]);
  expect(vlogViewed.mock.calls).toEqual([[{ vlogId: "early" }], [{ vlogId: "late" }]]);
  await press("ArrowRight");
  expect(films()).toEqual([["hers", "plays"]]);
  await press("ArrowLeft");
  expect(stamp()).toContain("9:32");
  page.remove();
  vi.restoreAllMocks();
});
