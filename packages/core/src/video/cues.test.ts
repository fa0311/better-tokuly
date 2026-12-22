import { describe, expect, it } from "vitest";
import { cuePlainText, cuesAt, initialSubtitleTrack, parseCues } from "./cues";

const vtt = (...cues: string[]) => `WEBVTT\n\n${cues.join("\n\n")}\n`;

describe("parseCues", () => {
  it("keeps the times and the plain text of a cue", () => {
    const [cue] = parseCues(vtt("00:00:01.000 --> 00:00:04.500\nこんにちは\nふたつめ"));
    expect(cue).toEqual({ start: 1, end: 4.5, nodes: ["こんにちは\nふたつめ"] });
  });

  it("draws the tags the web draws, nested", () => {
    const [cue] = parseCues(
      vtt(
        "00:00:01.000 --> 00:00:02.000\n<v Aoi>Hi <b>bold <i>it</i></b> <u>u</u> <ruby>漢<rt>かん</rt></ruby></v>",
      ),
    );
    expect(cue?.nodes).toEqual([
      {
        tag: "span",
        classes: [],
        voice: "Aoi",
        children: [
          "Hi ",
          {
            tag: "b",
            classes: [],
            children: ["bold ", { tag: "i", classes: [], children: ["it"] }],
          },
          " ",
          { tag: "u", classes: [], children: ["u"] },
          " ",
          {
            tag: "ruby",
            classes: [],
            children: ["漢", { tag: "rt", classes: [], children: ["かん"] }],
          },
        ],
      },
    ]);
  });

  it("namespaces classes, keeps the language, drops karaoke timestamps", () => {
    const [cue] = parseCues(
      vtt("00:00:01.000 --> 00:00:02.000\n<c.yellow.big>c</c> <lang en>x</lang> <00:00:01.500>k"),
    );
    expect(cue?.nodes).toEqual([
      { tag: "span", classes: ["cue-yellow", "cue-big"], children: ["c"] },
      " ",
      { tag: "span", classes: [], lang: "en", children: ["x"] },
      " ",
      "k",
    ]);
  });

  it("decodes WebVTT's character references", () => {
    const [cue] = parseCues(vtt("00:00:01.000 --> 00:00:02.000\na &amp; b &lt;i&gt; &#x41;"));
    expect(cuePlainText(cue?.nodes ?? [])).toBe("a & b <i> A");
  });

  it("keeps hostile markup as text, never as an element", () => {
    const [cue] = parseCues(
      vtt('00:00:01.000 --> 00:00:02.000\n<script>alert(1)</script><img src=x onerror="y">z'),
    );
    expect(cue?.nodes.every((node) => typeof node === "string")).toBe(true);
    expect(cuePlainText(cue?.nodes ?? [])).toContain("alert(1)");
  });

  it("reads nothing from a file that is not WebVTT", () => {
    expect(parseCues("1\n00:00:01,000 --> 00:00:02,000\nsrt")).toEqual([]);
  });
});

describe("cuesAt", () => {
  const cues = parseCues(
    vtt("00:00:01.000 --> 00:00:03.000\nA", "00:00:02.000 --> 00:00:04.000\nB"),
  );

  it("shows the cues of the moment, one per line", () => {
    expect(cuesAt(cues, 0.5)).toEqual([]);
    expect(cuesAt(cues, 1)).toEqual(["A"]);
    expect(cuesAt(cues, 2.5)).toEqual(["A", "\n", "B"]);
    expect(cuesAt(cues, 3)).toEqual(["B"]);
    expect(cuesAt(cues, 4)).toEqual([]);
  });
});

describe("initialSubtitleTrack", () => {
  const tracks = [
    { id: "ja", language: "ja", isDefault: true },
    { id: "en", language: "en", isDefault: false },
  ];

  it("opens with the language chosen last, else the default", () => {
    expect(initialSubtitleTrack(tracks, "en")).toBe("en");
    expect(initialSubtitleTrack(tracks, null)).toBe("ja");
    expect(initialSubtitleTrack(tracks, "fr")).toBe("ja");
  });

  it("stays off when the viewer turned captions off, or nothing is the default", () => {
    expect(initialSubtitleTrack(tracks, "off")).toBeNull();
    expect(initialSubtitleTrack([{ id: "en", language: "en", isDefault: false }], null)).toBeNull();
  });
});
