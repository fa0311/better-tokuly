/// <reference path="./webvtt-parser.d.ts" />
import { WebVTTParser } from "webvtt-parser";

/**
 * A subtitle cue's rich text, as both players draw it: `<b>`, `<i>`, `<u>`,
 * `<ruby>`/`<rt>` as those elements; `<c.class>`, `<v Name>` and
 * `<lang en>` as spans with namespaced classes (`cue-…`), the voice and the
 * language; karaoke timestamps dropped with their text kept; anything else
 * as text. The web reads it from the browser's parser
 * (`features/video/player/cue-rich-text.ts`), the app with `parseCues`.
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

/** A cue of a track: from `start` to `end`, in seconds of the video. */
export interface Cue {
  start: number;
  end: number;
  nodes: CueNode[];
}

/** Class annotations kept: anything else could not be a class name of the player. */
const CLASS_NAME = /^[A-Za-z0-9_-]+$/;

/** The character references WebVTT defines (the parser's own default table drops their `;`). */
const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
  "&lrm;": "‎",
  "&rlm;": "‏",
};

/** What `webvtt-parser` makes of a cue's text. */
interface ParsedNode {
  type: "text" | "object" | "timestamp";
  name?: string;
  value?: string | number;
  classes?: string[];
  children?: ParsedNode[];
}

const TAG_OF: Record<string, CueElement["tag"]> = {
  b: "b",
  i: "i",
  u: "u",
  ruby: "ruby",
  rt: "rt",
  c: "span",
  v: "span",
  lang: "span",
};

function nodesOf(parsed: readonly ParsedNode[]): CueNode[] {
  const nodes: CueNode[] = [];
  for (const node of parsed) {
    if (node.type === "text") {
      if (typeof node.value === "string" && node.value) nodes.push(node.value);
      continue;
    }
    // Timestamps time the text (karaoke); they are not text.
    if (node.type !== "object") continue;
    const children = nodesOf(node.children ?? []);
    const tag = node.name ? TAG_OF[node.name] : undefined;
    if (!tag) {
      nodes.push(...children);
      continue;
    }
    const value = typeof node.value === "string" && node.value ? node.value : undefined;
    nodes.push({
      tag,
      classes: (node.classes ?? [])
        .filter((name) => CLASS_NAME.test(name))
        .map((name) => `cue-${name}`),
      ...(node.name === "v" && value ? { voice: value } : {}),
      ...(node.name === "lang" && value ? { lang: value } : {}),
      children,
    });
  }
  return nodes;
}

/**
 * The cues of a WebVTT file, in order, each with its rich text. A file the
 * parser cannot read at all gives no cues; a broken cue is skipped and the
 * rest are kept, as a browser does.
 */
export function parseCues(text: string): Cue[] {
  const parsed = new WebVTTParser(ENTITIES).parse(text, "metadata") as {
    cues: { startTime: number; endTime: number; tree: { children: ParsedNode[] } }[];
  };
  return parsed.cues
    .filter((cue) => cue.endTime > cue.startTime)
    .map((cue) => ({ start: cue.startTime, end: cue.endTime, nodes: nodesOf(cue.tree.children) }));
}

/** The cues on screen at `seconds`, joined by line breaks into one text, as a player shows them. */
export function cuesAt(cues: readonly Cue[], seconds: number): CueNode[] {
  return cues
    .filter((cue) => cue.start <= seconds && seconds < cue.end)
    .flatMap((cue, index) => (index === 0 ? cue.nodes : ["\n", ...cue.nodes]));
}

/** The plain text of parsed nodes, for telling an empty cue from a shown one. */
export function cuePlainText(nodes: readonly CueNode[]): string {
  return nodes
    .map((node) => (typeof node === "string" ? node : cuePlainText(node.children)))
    .join("");
}

/**
 * The track a player opens with: the one in the language the viewer last
 * chose (`"off"`: none), else the video's default track, else none.
 */
export function initialSubtitleTrack(
  tracks: readonly { id: string; language: string; isDefault: boolean }[],
  wanted: string | null,
): string | null {
  if (wanted === "off") return null;
  const preferred = wanted ? tracks.find((track) => track.language === wanted) : undefined;
  return (preferred ?? tracks.find((track) => track.isDefault))?.id ?? null;
}
