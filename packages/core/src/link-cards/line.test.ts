import { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { type IdentityProps, identityOf } from "../identity";
import { testI18n } from "../testing/i18n";
import { type LinkCard, linkCardOf, namedLink, ownLinkAlone, textInLine } from "./index";

const ORIGIN = "https://tokuly.example";
const NOTE = `${ORIGIN}/notes/1`;
const card = (fields: Partial<Extract<LinkCard, { status: "available" }>> = {}): LinkCard => ({
  status: "available",
  kind: "note",
  subject: { type: common.SubjectType.NOTE, id: "1" },
  title: "はじめての\nノート",
  imageUrl: "",
  emoji: "📝",
  path: "/note/1",
  ...fields,
});

const nameOf = (who: IdentityProps) => identityOf(who)?.name ?? "";

describe("a link in a line of text", () => {
  const i18n = testI18n();

  it("is the thing's kind and title", () => {
    expect(namedLink(i18n, NOTE, card(), nameOf)?.label).toBe("📝 ノート: はじめての ノート");
    expect(namedLink(i18n, NOTE, card({ kind: "place", title: "" }), nameOf)?.label).toBe(
      "📍 スポット",
    );
    expect(namedLink(testI18n("en"), NOTE, card({ title: "Hi" }), nameOf)?.label).toBe(
      "📝 Note: Hi",
    );
  });

  it("never is the address while the thing is read, nor for one that names nothing a guess", () => {
    expect(namedLink(i18n, NOTE, undefined, nameOf)?.label).toBe("🔗 リンク");
    const failed = linkCardOf({ data: undefined, isPending: false, isLoadingError: true });
    expect(namedLink(i18n, NOTE, failed, nameOf)?.label).toBe("🔗 リンク");
    expect(namedLink(i18n, NOTE, { status: "plain" }, nameOf)).toBeUndefined();
  });

  it("does not say what a thing the viewer may not see is", () => {
    const label = namedLink(i18n, NOTE, { status: "unavailable", kind: "note" }, nameOf)?.label;
    expect(label).toBe("🫥 ここからは見られないよ");
  });

  it("stands in the text at its own place, not at an address that begins the same", () => {
    const link = { url: NOTE, label: "📝 ノート: あ" };
    expect(textInLine(`みて\n${NOTE}すごい`, link)).toBe("みて 📝 ノート: あ すごい");
    expect(textInLine(`${NOTE}2 と ${NOTE}`, link)).toBe(`${NOTE}2 と 📝 ノート: あ`);
    expect(textInLine(`これ${NOTE}見て`, link)).toBe("これ 📝 ノート: あ 見て");
    expect(textInLine(`「${NOTE}」`, link)).toBe("「📝 ノート: あ」");
    expect(textInLine(`みて\n${NOTE}`)).toBe(`みて ${NOTE}`);
  });

  it("is the whole text only when nothing else is in it", () => {
    expect(ownLinkAlone(` ${NOTE}\n`, ORIGIN)).toBe(NOTE);
    expect(ownLinkAlone(`${NOTE} みて`, ORIGIN)).toBeUndefined();
    expect(ownLinkAlone("https://example.com/notes/1", ORIGIN)).toBeUndefined();
  });
});
