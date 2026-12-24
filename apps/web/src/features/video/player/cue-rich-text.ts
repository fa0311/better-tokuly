/**
 * A WebVTT cue's rich text, as the player draws it.
 *
 * The browser's own WebVTT parser reads the cue's markup: `getCueAsHTML()`
 * builds a fragment by the specification's cue text DOM construction rules —
 * `<b>`, `<i>`, `<u>`, `<ruby>`/`<rt>` as those elements, `<c.class>`,
 * `<v Name>` (the name as `title`) and `<lang en>` (as `lang`) as spans,
 * character references decoded, karaoke timestamps as processing
 * instructions, and anything else as text. This walks that fragment into a
 * small tree of those elements only, which the player turns into React
 * elements: nothing of the file is ever inserted as HTML.
 *
 * Class annotations are namespaced (`cue-…`) so a subtitle file cannot
 * borrow the app's own utility classes to restyle the player; the file's
 * `STYLE` block is dropped when the track is stored, so the classes are
 * hooks for the player's stylesheet, not the author's CSS.
 */

export type CueNode = string | CueElement;

export interface CueElement {
  tag: "b" | "i" | "u" | "ruby" | "rt" | "span";
  /** Namespaced class names from `<c.foo>`-style annotations. */
  classes: string[];
  /** The speaker of a `<v Name>` voice span. */
  voice?: string;
  /** The language of a `<lang en>` span. */
  lang?: string;
  children: CueNode[];
}

/** The plain text of parsed nodes, for telling an empty cue from a shown one. */
export function cuePlainText(nodes: readonly CueNode[]): string {
  return nodes
    .map((node) => (typeof node === "string" ? node : cuePlainText(node.children)))
    .join("");
}

const TAGS = new Set<string>(["b", "i", "u", "ruby", "rt", "span"]);
const CLASS_NAME = /^[A-Za-z0-9_-]+$/;
const TEXT_NODE = 3;
const ELEMENT_NODE = 1;

/** The rich text of a cue's fragment (`VTTCue.getCueAsHTML()`). */
export function cueNodesOf(fragment: Node): CueNode[] {
  const nodes: CueNode[] = [];
  for (const child of Array.from(fragment.childNodes)) {
    if (child.nodeType === TEXT_NODE) {
      if (child.textContent) nodes.push(child.textContent);
      continue;
    }
    // Timestamps are processing instructions: they time the text, they are not text.
    if (child.nodeType !== ELEMENT_NODE) continue;
    const element = child as Element;
    const children = cueNodesOf(element);
    const tag = element.localName;
    if (!TAGS.has(tag)) {
      nodes.push(...children);
      continue;
    }
    nodes.push({
      tag: tag as CueElement["tag"],
      classes: Array.from(element.classList)
        .filter((name) => CLASS_NAME.test(name))
        .map((name) => `cue-${name}`),
      ...(element.getAttribute("title") ? { voice: element.getAttribute("title")! } : {}),
      ...(element.getAttribute("lang") ? { lang: element.getAttribute("lang")! } : {}),
      children,
    });
  }
  return nodes;
}
