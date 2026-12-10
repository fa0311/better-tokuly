import { screenFor } from "#/seams/links";

describe("video links", () => {
  it("open the app's own video screens", () => {
    expect(screenFor("/watch")).toBe("/watch");
    expect(screenFor("/watch/abc123")).toBe("/watch/abc123");
    expect(screenFor("/watch/history")).toBe("/watch/history");
    expect(screenFor("/watch/playlists")).toBe("/watch/library");
    expect(screenFor("/c/natsu")).toBe("/c/natsu");
    expect(screenFor("/c/natsu/videos")).toBe("/c/natsu?tab=videos");
    expect(screenFor("/c/natsu/shorts")).toBe("/c/natsu?tab=shorts");
    expect(screenFor("/playlist/WL")).toBe("/playlist/WL");
  });

  it("open a watch party from either of its links", () => {
    expect(screenFor("/party/CODE1")).toBe("/party/CODE1");
    expect(screenFor("/join/party/CODE1")).toBe("/party/CODE1");
    // A community's invite is another area's.
    expect(screenFor("/join/abc")).toBe("/g/join/abc");
  });

  it("leave the studio on the web", () => {
    expect(screenFor("/studio/channels/new")).toBe(
      `/web?path=${encodeURIComponent("/studio/channels/new")}`,
    );
    // One video's editor is native.
    expect(screenFor("/studio/videos/abc123")).toBe("/studio/videos/abc123");
    expect(screenFor("/studio/videos/abc123?tab=subtitles")).toBe(
      "/studio/videos/abc123?tab=subtitles",
    );
  });
});
