import { describe, expect, it } from "vitest";
import { initialSubtitleTrack, subtitleTrackIn } from "./subtitles";

const tracks = [
  { id: "ja", language: "ja", isDefault: true },
  { id: "en", language: "en", isDefault: false },
];

describe("initialSubtitleTrack", () => {
  it("opens with the language chosen last", () => {
    expect(initialSubtitleTrack(tracks, "en", "ja")).toBe("en");
    expect(initialSubtitleTrack(tracks, "ja", "en")).toBe("ja");
  });

  it("opens with the viewer's own language, else the default", () => {
    expect(initialSubtitleTrack(tracks, null, "ja")).toBe("ja");
    expect(initialSubtitleTrack(tracks, null, "en")).toBe("en");
    expect(initialSubtitleTrack(tracks, null, "fr")).toBe("ja");
    expect(initialSubtitleTrack(tracks, "fr", "fr")).toBe("ja");
  });

  it("stays off when the viewer turned captions off, or nothing is the default", () => {
    expect(initialSubtitleTrack(tracks, "off", "ja")).toBeNull();
    const none = [{ id: "en", language: "en", isDefault: false }];
    expect(initialSubtitleTrack(none, null, "en")).toBeNull();
  });
});

describe("subtitleTrackIn", () => {
  it("finds a tag however it is written, the exact one first", () => {
    const chinese = [{ language: "zh-Hans" }, { language: "zh-Hant" }, { language: "en" }];
    expect(subtitleTrackIn(chinese, "zh_hant")?.language).toBe("zh-Hant");
    expect(subtitleTrackIn(chinese, "zh")?.language).toBe("zh-Hans");
    expect(subtitleTrackIn(chinese, "en-US")?.language).toBe("en");
    expect(subtitleTrackIn(chinese, "ja")).toBeUndefined();
  });
});
