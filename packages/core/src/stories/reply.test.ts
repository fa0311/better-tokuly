import { en, ja } from "@tokuly/i18n";
import { expect, it } from "vitest";
import { storyReply } from "./reply";

it("says which story a reply answers", () => {
  expect(storyReply({ title: "海" }, "いいね")).toEqual({
    key: "stories:viewer.replyToTitled",
    values: { title: "海", text: "いいね" },
  });
  expect(storyReply({ title: "" }, "いいね")).toEqual({
    key: "stories:viewer.replyTo",
    values: { text: "いいね" },
  });
  for (const strings of [ja, en]) {
    expect(strings.stories.viewer.replyToTitled).toContain("{{title}}");
    expect(strings.stories.viewer.replyTo).toContain("{{text}}");
  }
});
