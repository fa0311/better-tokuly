import { beforeAll, describe, expect, it } from "vitest";
import { createI18n, loadAllStrings } from "#/lib/i18n";
import type { Embed, EmbedThing } from "#/lib/playable";
import { embedDocument } from "./page";

const thing: EmbedThing = {
  kind: "video",
  id: "v1",
  page: "/watch/v1",
  title: "文化祭</script><b>",
  by: "放送部",
  byPage: "/c/housou",
  poster: "/media/p.webp",
  width: 1920,
  height: 1080,
};
const recording = {
  hlsUrl: "/media/v1.m3u8",
  mp4Url: "",
  storyboardUrl: "",
  durationSeconds: 5,
  chapters: [],
  subtitles: [],
};

beforeAll(async () => {
  await Promise.all([loadAllStrings("ja"), loadAllStrings("en")]);
});

const draw = (embed: Embed, language: "ja" | "en" = "ja") =>
  embedDocument({
    embed,
    asked: { kind: "video", id: "v1" },
    i18n: createI18n(language),
    nonce: "n0nce",
    assets: { entry: "/assets/embed/entry.js", style: "/assets/embed/embed.css" },
    origin: "https://tokuly.test",
  });

describe("the embed's page", () => {
  it("shows the title, who it is by, and the way to Tokuly before any script runs", () => {
    const html = draw({ state: "recording", thing, recording });
    expect(html).toContain("放送部");
    expect(html).toContain('href="/watch/v1" target="_blank"');
    expect(html).toContain('id="play" aria-label="再生"');
    expect(html).toContain('<link rel="canonical" href="https://tokuly.test/watch/v1"/>');
  });

  it("keeps what somebody wrote as text, in the page and in the data for the player", () => {
    const html = draw({ state: "recording", thing, recording });
    expect(html).not.toContain("文化祭</script>");
    expect(html).not.toContain("<b>");
    const given = /id="embed-given">(.*?)<\/script>/.exec(html)?.[1] ?? "";
    expect(JSON.parse(given)).toMatchObject({
      title: thing.title,
      words: { video: { player: { play: "再生" } } },
    });
  });

  it("gives the live player its own words and those of the quality menu", () => {
    const html = draw({
      state: "live",
      thing: { ...thing, kind: "live", page: "/live/l1" },
      stream: {
        playback: {
          hlsUrl: "/live/hls/l1/index.m3u8",
          whepUrl: "",
          dvrGetUrl: "",
          dvrWindowSeconds: 0,
          token: "",
          hasLowerQualities: true,
        },
        startedAtMs: 0,
        lowLatency: false,
        reportIntervalSeconds: 15,
      },
    });
    const given = /id="embed-given">(.*?)<\/script>/.exec(html)?.[1] ?? "";
    expect(JSON.parse(given)).toMatchObject({
      words: {
        live: { player: { pause: expect.any(String) } },
        video: { player: { settings: "設定", quality: "画質", auto: expect.any(String) } },
      },
      stream: { playback: { hasLowerQualities: true } },
    });
  });

  it("says nothing of a closed thing, and loads no script for it", () => {
    const html = draw({ state: "closed" }, "en");
    expect(html).toContain("You can&#x27;t watch this here");
    expect(html).toContain('href="/watch/v1"');
    expect(html).not.toContain("entry.js");
    expect(html).not.toContain("canonical");
  });

  it("offers to ask again when the server did not answer", () => {
    const html = draw({ state: "unreachable" });
    expect(html).toContain('href="/embed/watch/v1"');
    expect(html).not.toContain("消されている");
  });

  it("has no play button for a stream that is over", () => {
    const over = { ...thing, kind: "live", page: "/live/l1" } as const;
    const html = draw({ state: "ended", thing: over });
    expect(html).toContain("この配信は終わったよ");
    expect(html).not.toContain('id="play"');
    expect(html).not.toContain("entry.js");
  });

  it("calls a thing without a title what it is", () => {
    const untitled = { ...thing, kind: "short", title: "" } as const;
    expect(draw({ state: "recording", thing: untitled, recording })).toContain("<title>ショート");
  });
});
