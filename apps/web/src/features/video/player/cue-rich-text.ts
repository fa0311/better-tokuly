/**
 * A WebVTT cue's rich text, parsed into a small tree the player can draw.
 *
 * The browser parses the track file but only hands back plain text
 * (`getCueAsHTML().textContent`), so the markup a subtitle file carries —
 * `<b>`, `<i>`, `<u>`, `<ruby>`/`<rt>`, `<c.class>`, `<v Speaker>`,
 * `<lang en>` — is read here from the cue's raw text instead. This is an
 * allowlist parser, not HTML: only the tags the WebVTT specification
 * defines for cue text become elements, with no attributes besides the
 * class, voice and language annotations those tags carry. Anything else,
 * `<script>` included, stays literal text, as a browser shows it.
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

const TAGS = new Set(["c", "v", "lang", "b", "i", "u", "ruby", "rt"]);

/** One markup token: a start/end tag with its annotations, or a karaoke timestamp. */
const TOKEN =
  /<(\/?)([A-Za-z]+)((?:\.[^\s<>]+)*)(?:\s+([^<>]*))?>|<\d{2,}:\d{2}(?::\d{2})?\.\d{3}>/g;

const CLASS_NAME = /^[A-Za-z0-9_-]+$/;
const LANGUAGE_TAG = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;

/** The character references WebVTT defines, plus numeric ones. */
const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  nbsp: "\u00a0",
  lrm: "\u200e",
  rlm: "\u200f",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9A-Fa-f]+|#\d+|[A-Za-z]+);/g, (whole, body: string) => {
    if (body.startsWith("#")) {
      const code = body[1] === "x" ? Number.parseInt(body.slice(2), 16) : Number(body.slice(1));
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[body] ?? whole;
  });
}

function classes(annotation: string): string[] {
  return annotation
    .split(".")
    .filter((name) => CLASS_NAME.test(name))
    .map((name) => `cue-${name}`);
}

/** Parses one cue's raw text (as `VTTCue.text` holds it) into rich-text nodes. */
export function parseCueText(text: string): CueNode[] {
  const root: CueElement = { tag: "span", classes: [], children: [] };
  // Open elements with the cue tag that opened each: `c`, `v` and `lang`
  // all draw as spans but close separately.
  const stack: { name: string; element: CueElement }[] = [{ name: "", element: root }];
  const top = () => stack[stack.length - 1]!.element;
  const pushText = (raw: string) => {
    if (raw) top().children.push(decodeEntities(raw));
  };

  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [whole, closing, name, annotation, rest] = match;
    if (name === undefined) {
      // A karaoke timestamp tag: it times the text after it, it is not text.
      pushText(text.slice(last, match.index));
      last = match.index + whole.length;
      continue;
    }
    if (!TAGS.has(name)) continue; // Not cue markup: literal text, handled by the slice below.
    pushText(text.slice(last, match.index));
    last = match.index + whole.length;

    if (closing) {
      // Close the nearest matching open element, and anything opened inside it.
      const open = stack.findLastIndex((entry, index) => index > 0 && entry.name === name);
      if (open > 0) stack.length = open;
      continue;
    }
    const element: CueElement = {
      tag: name === "c" || name === "v" || name === "lang" ? "span" : (name as CueElement["tag"]),
      classes: classes(annotation ?? ""),
      children: [],
    };
    if (name === "v" && rest?.trim()) element.voice = rest.trim();
    if (name === "lang" && rest && LANGUAGE_TAG.test(rest.trim())) element.lang = rest.trim();
    top().children.push(element);
    stack.push({ name, element });
  }
  pushText(text.slice(last));
  return root.children;
}

/** The plain text of parsed nodes, for telling an empty cue from a shown one. */
export function cuePlainText(nodes: CueNode[]): string {
  return nodes
    .map((node) => (typeof node === "string" ? node : cuePlainText(node.children)))
    .join("");
}
