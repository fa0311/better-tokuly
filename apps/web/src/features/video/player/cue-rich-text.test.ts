// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { type CueNode, cueNodesOf, cuePlainText } from "./cue-rich-text";

/**
 * A fragment of the shape `VTTCue.getCueAsHTML()` returns (jsdom has no
 * WebVTT parser): what the browser builds from a cue's markup.
 */
const fragment = (html: string): DocumentFragment => {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content;
};

/** The tags of a node list, text as itself, for compact shape assertions. */
const shape = (nodes: CueNode[]): unknown =>
  nodes.map((node) => (typeof node === "string" ? node : [node.tag, shape(node.children)]));

describe("cueNodesOf", () => {
  it("leaves plain text as it is", () => {
    expect(cueNodesOf(fragment("一行目\n二行目"))).toEqual(["一行目\n二行目"]);
    expect(cueNodesOf(fragment("1 &lt; 2"))).toEqual(["1 < 2"]);
  });

  it("reads bold, italic and underline, nested, and ruby", () => {
    expect(shape(cueNodesOf(fragment("a <b>bold <i>and italic</i></b> <u>under</u>")))).toEqual([
      "a ",
      ["b", ["bold ", ["i", ["and italic"]]]],
      " ",
      ["u", ["under"]],
    ]);
    expect(shape(cueNodesOf(fragment("<ruby>漢字<rt>かんじ</rt></ruby>です")))).toEqual([
      ["ruby", ["漢字", ["rt", ["かんじ"]]]],
      "です",
    ]);
  });

  it("reads class, voice and language spans, with classes namespaced", () => {
    const [classed, , voice, , lang] = cueNodesOf(
      fragment(
        '<span class="warning text-red-500">注意</span> <span class="loud" title="とく">やあ</span> <span lang="en">hello</span>',
      ),
    );
    expect(classed).toMatchObject({ tag: "span", classes: ["cue-warning", "cue-text-red-500"] });
    expect(voice).toMatchObject({ tag: "span", classes: ["cue-loud"], voice: "とく" });
    expect(lang).toMatchObject({ tag: "span", lang: "en" });
  });

  it("keeps the text of timestamps' cues and drops the timestamps", () => {
    const cue = fragment("one ");
    cue.append(document.createProcessingInstruction("timestamp", "00:00:01.000"), "two");
    expect(cueNodesOf(cue)).toEqual(["one ", "two"]);
  });

  it("draws nothing but the cue elements: anything else is its text", () => {
    const nodes = cueNodesOf(fragment('<a href="javascript:x">link</a><div>block</div>'));
    expect(nodes).toEqual(["link", "block"]);
  });
});

describe("cuePlainText", () => {
  it("is the text of every node", () => {
    expect(cuePlainText(cueNodesOf(fragment("<b>a</b><ruby>b<rt>c</rt></ruby>")))).toBe("abc");
  });
});
