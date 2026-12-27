import { expect, test } from "vitest";
import { kindEmoji } from "../feed/activity";
import { badgeLook } from "./badge";
import type { Happening } from "./model";

const thing = (kind: Happening["kind"], emoji: string, picture?: string): Happening => ({
  id: "a",
  kind,
  at: "pin",
  startedAt: 0,
  path: "",
  emoji,
  picture,
  title: "",
});

test.each([undefined, "/picture.webp"])(
  "the kinds are told apart without their colours",
  (picture) => {
    const looks = [
      ...["note", "video", "short", "moment", "vlog", "ask"].map((kind) =>
        thing("post", kindEmoji(kind), picture),
      ),
      thing("story", kindEmoji("story"), picture),
      thing("live", kindEmoji("live"), picture),
      thing("room", "🎧"),
      thing("music", "🎵", picture),
      thing("plan", "📅"),
      thing("other", kindEmoji("geo")),
      thing("other", kindEmoji("geo.trip")),
      ...["sealed", "opened", "found"].map((state) => thing("drop", kindEmoji(`drop.${state}`))),
    ].map((happening) => {
      const { shape, glyph } = badgeLook(happening);
      return `${shape} ${glyph}`;
    });
    expect(new Set(looks).size).toBe(looks.length);
  },
);
