import { common, create, notes } from "@tokuly/api";
import { storyPosts } from "@tokuly/core/stories";
import { beforeEach, expect, it } from "vitest";
import signOut from "./sign-out";
import {
  closeStoryViewer,
  dropFromStoryViewer,
  leaveStoryViewer,
  openStoryViewer,
  returnToStories,
  useStoryViewer,
} from "./viewer-store";

const reelOf = (id: string) => ({
  user: create(common.UserSummarySchema, { id }),
  posts: storyPosts([
    create(notes.StorySchema, {
      id: `of ${id}`,
      items: [{ content: { case: "media", value: {} } }],
    }),
  ]),
});
const playing = () => {
  const { reels, reelIndex } = useStoryViewer.getState();
  return reels?.[reelIndex]?.user?.id;
};

beforeEach(() => signOut.forget());

it("goes on with the story it was left at", () => {
  returnToStories({ reels: [reelOf("hina"), reelOf("aoi")], reelIndex: 1 });
  expect(playing()).toBe("aoi");
});

it("does not play somebody again who was blocked meanwhile, until their stories are read anew", () => {
  const reels = [reelOf("hina")];
  openStoryViewer(reels);
  leaveStoryViewer();
  dropFromStoryViewer("hina");
  openStoryViewer([reelOf("aoi")]);
  closeStoryViewer();
  returnToStories({ reels, reelIndex: 0 });
  expect(playing()).toBeUndefined();
  openStoryViewer(reels);
  expect(playing()).toBe("hina");
  expect(useStoryViewer.getState().removedUserIds.has("hina")).toBe(false);
});

it("left for a page, it leads nowhere else", () => {
  let closed = 0;
  openStoryViewer([reelOf("hina")], { onClose: () => closed++ });
  leaveStoryViewer();
  expect(playing()).toBeUndefined();
  expect(closed).toBe(0);
});
