import { create } from "@bufbuild/protobuf";
import { notify } from "@tokuly/api";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EntryText } from "./entry-text";

vi.mock("#/features/emoji", async () => ({
  ...(await vi.importActual<object>("#/features/emoji/emoji")),
  EmojiText: ({ text }: { text: string }) => `here(${text})`,
}));

const draw = (kind: string, emojis: { name: string; image: { url: string } }[] = []) => {
  const entry = create(notify.NotificationSchema, { kind, title: "ボブ :cat:さん", emojis });
  return renderToStaticMarkup(<EntryText entry={entry} text={entry.title} />);
};

describe("the emoji in an entry", () => {
  it("are those that came with it when it is from another server", () => {
    const drawn = draw("note.remote_like", [{ name: "cat", image: { url: "/media/remote/cat" } }]);
    expect(drawn).toContain('src="/media/remote/cat"');
    expect(drawn).toMatch(/^ボブ <img .*>さん$/);
  });

  it("are never this server's for a name from elsewhere", () => {
    expect(draw("note.remote_like")).toBe("ボブ :cat:さん");
  });

  it("are this server's for an entry from here", () => {
    expect(draw("social.followed")).toBe("here(ボブ :cat:さん)");
  });
});
