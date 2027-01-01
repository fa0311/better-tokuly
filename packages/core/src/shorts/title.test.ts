import { expect, it } from "vitest";
import type { FeedContext } from "./search";
import { feedTitle } from "./title";

const t = ((key: string) => `<${key}>`) as unknown as Parameters<typeof feedTitle>[0];

it.each<[FeedContext, string]>([
  [{ kind: "channel", key: "mio" }, "@mio"],
  [{ kind: "hashtag", key: "ねこ" }, "#ねこ"],
  // A person's shorts, from their profile: `bar.title` has no word for them.
  [{ kind: "user", key: "u1" }, "<profile.title>"],
  [{ kind: "friends" }, "<tabs.friends>"],
  [{ kind: "link" }, "<bar.title.link>"],
  [{ kind: "saved" }, "<bar.title.saved>"],
])("the list a short is played in has a title: %o", (context, title) => {
  expect(feedTitle(t, context)).toBe(title);
});
