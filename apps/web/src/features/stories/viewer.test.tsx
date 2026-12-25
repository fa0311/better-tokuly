// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { common, create, notes } from "@tokuly/api";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { StoryViewer } from "./viewer";
import { openStoryViewer, useStoryViewer } from "./viewer-store";

let confirm: () => Promise<void> = async () => {};
let linkRead = true;
const viewed = vi.hoisted(() => vi.fn(async () => ({})));

vi.mock("#/features/emoji", () => ({ recordEmojiUse: vi.fn() }));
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
vi.mock("#/features/notes", () => ({ isVideo: () => false, useAttachedVideo: vi.fn() }));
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
vi.mock("#/components/ui/menu", () => ({ Menu: () => null }));
vi.mock("#/components/ui/confirm", () => ({
  ConfirmDialog: ({ title, onConfirm }: { title: string; onConfirm(): Promise<void> }) => {
    if (title === "viewer.deleteTitle") confirm = onConfirm;
    return null;
  },
}));
vi.mock("./highlights", () => ({
  HighlightEditor: () => null,
  HighlightPicker: () => null,
  useDeleteHighlight: () => vi.fn(),
}));
vi.mock("#/lib/toast-room", () => ({ useStandsOnBottom: () => null }));
vi.mock("./viewers", () => ({ ViewersDialog: () => null }));
vi.mock("./api", () => ({
  patchStory: vi.fn(),
  removeStory: vi.fn(),
  storyClient: () => ({ deleteStory: async () => ({}), markStoryViewed: viewed }),
  storyKeys: { viewers: () => ["viewers"] },
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "ja" } }),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
window.matchMedia = vi.fn(() => ({ matches: true })) as never;

it("closes when the last story it shows is deleted from it", async () => {
  const reel = {
    user: create(common.UserSummarySchema, { id: "me" }),
    stories: [
      create(notes.StorySchema, { id: "s", items: [{ content: { case: "media", value: {} } }] }),
    ],
  };
  openStoryViewer([reel]);
  const failed = vi.fn();
  const root = createRoot(document.createElement("div"), { onUncaughtError: failed });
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
    stories: [
      create(notes.StorySchema, {
        id: "t",
        items: [{ content: { case: "thingUrl", value: url }, caption: "みて！" }],
      }),
    ],
  };
  openStoryViewer([reel]);
  const page = document.createElement("div");
  const root = createRoot(page);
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
