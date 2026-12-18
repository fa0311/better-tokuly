import { describe, expect, it } from "vitest";
import { type CueNode, cuePlainText, parseCueText } from "./cue-rich-text";

/** The tags of a node list, text as `#text`, for compact shape assertions. */
const shape = (nodes: CueNode[]): unknown =>
  nodes.map((node) => (typeof node === "string" ? node : [node.tag, shape(node.children)]));

describe("parseCueText", () => {
  it("leaves plain text as it is", () => {
    expect(parseCueText("こんにちは、字幕です")).toEqual(["こんにちは、字幕です"]);
    expect(parseCueText("一行目\n二行目")).toEqual(["一行目\n二行目"]);
    expect(parseCueText("1 < 2 and 3 > 2")).toEqual(["1 < 2 and 3 > 2"]);
  });

  it("reads bold, italic and underline, nested", () => {
    expect(shape(parseCueText("a <b>bold <i>and italic</i></b> <u>under</u>"))).toEqual([
      "a ",
      ["b", ["bold ", ["i", ["and italic"]]]],
      " ",
      ["u", ["under"]],
    ]);
  });

  it("reads ruby annotations", () => {
    expect(shape(parseCueText("<ruby>漢字<rt>かんじ</rt></ruby>です"))).toEqual([
      ["ruby", ["漢字", ["rt", ["かんじ"]]]],
      "です",
    ]);
  });

  it("reads class, voice and language spans", () => {
    const [classed, , voice, , lang] = parseCueText(
      "<c.warning.big>注意</c> <v.loud とく>やあ</v> <lang en>hello</lang>",
    );
    expect(classed).toMatchObject({ tag: "span", classes: ["cue-warning", "cue-big"] });
    expect(voice).toMatchObject({ tag: "span", classes: ["cue-loud"], voice: "とく" });
    expect(lang).toMatchObject({ tag: "span", lang: "en" });
  });

  it("namespaces classes so a file cannot borrow the app's utility classes", () => {
    const [node] = parseCueText("<c.fixed.inset-0.bg-red-500>x</c>");
    expect(node).toMatchObject({ classes: ["cue-fixed", "cue-inset-0", "cue-bg-red-500"] });
  });

  it("drops karaoke timestamp tags and keeps the text they time", () => {
    expect(parseCueText("<00:00:01.000>kara<00:00:02.500>oke")).toEqual(["kara", "oke"]);
  });

  it("decodes the character references WebVTT defines", () => {
    expect(parseCueText("fish &amp; chips &lt;3&nbsp;! &#65;&#x42;")).toEqual([
      "fish & chips <3\u00a0! AB",
    ]);
    expect(parseCueText("&unknown; &amp")).toEqual(["&unknown; &amp"]);
  });

  it("keeps markup outside the allowlist as literal text", () => {
    for (const hostile of [
      "<script>alert(1)</script>",
      '<img src=x onerror="alert(1)">',
      '<a href="javascript:alert(1)">click</a>',
      '<span style="position:fixed">x</span>',
    ]) {
      const nodes = parseCueText(hostile);
      // No element is created from it: the whole thing is shown as text.
      expect(nodes.every((node) => typeof node === "string")).toBe(true);
      expect(cuePlainText(nodes)).toBe(hostile);
    }
    // Attributes on an allowed tag are not carried over either.
    expect(parseCueText('<b onclick="alert(1)">bold</b>')).toEqual([
      { tag: "b", classes: [], children: ["bold"] },
    ]);
  });

  it("survives unclosed, stray and mismatched tags", () => {
    expect(shape(parseCueText("<b>bold"))).toEqual([["b", ["bold"]]]);
    expect(parseCueText("text</b>more")).toEqual(["text", "more"]);
    expect(shape(parseCueText("<b><i>x</b>y</i>"))).toEqual([["b", [["i", ["x"]]]], "y"]);
  });

  it("reports the plain text of rich nodes", () => {
    expect(
      cuePlainText(parseCueText("<v とく><b>やあ</b>、<ruby>世界<rt>せかい</rt></ruby></v>")),
    ).toBe("やあ、世界せかい");
    expect(cuePlainText(parseCueText("<b></b>"))).toBe("");
  });
});
