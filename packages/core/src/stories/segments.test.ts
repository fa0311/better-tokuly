import { create, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { storyCover } from "./cache";
import { daySegments, itemMedia, itemThing, reelStart, storyPosts } from "./segments";

const story = (id: string, items: number, viewed = false) =>
  create(notes.StorySchema, {
    id,
    viewed,
    items: Array.from({ length: items }, (_, index) => ({ caption: `${id}-${index}` })),
  });

describe("story segments", () => {
  it("plays every item of every story in order, each with its own key", () => {
    const segments = daySegments(storyPosts([story("a", 2), story("b", 1)]));
    expect(segments.map((segment) => segment.key)).toEqual(["a:0", "a:1", "b:0"]);
    expect(segments[1]).toMatchObject({ kind: "story", item: { caption: "a-1" } });
  });

  it("starts at the first story not watched yet", () => {
    expect(reelStart(storyPosts([story("a", 2, true), story("b", 1), story("c", 1)]))).toBe(2);
  });

  it("starts at the story asked for, watched or not", () => {
    expect(reelStart(storyPosts([story("a", 1), story("b", 1, true)]), "b")).toBe(1);
  });

  it("starts at the beginning when everything was watched, or the story is gone", () => {
    expect(reelStart(storyPosts([story("a", 1, true), story("b", 1, true)]))).toBe(0);
    expect(reelStart(storyPosts([story("a", 1)]), "gone")).toBe(0);
  });

  it("knows a photo from a thing, and takes the cover from the photo", () => {
    const image = { url: "https://media.test/a.webp" };
    const mixed = create(notes.StorySchema, {
      id: "m",
      items: [
        { content: { case: "thingUrl", value: "https://tokuly.test/notes/1" } },
        { content: { case: "media", value: { image } } },
      ],
    });
    expect(mixed.items.map(itemThing)).toEqual(["https://tokuly.test/notes/1", undefined]);
    expect(itemMedia(mixed.items[1]!)?.image?.url).toBe(image.url);
    expect(storyCover(mixed)?.url).toBe(image.url);
    expect(storyCover({ ...mixed, items: mixed.items.slice(0, 1) })).toBeUndefined();
  });
});
