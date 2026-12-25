import { common } from "@tokuly/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { embedCode, SHARE_SURFACES, shareSurfaces, withSharedLink } from "./share";

describe("shareSurfaces", () => {
  it("offers every place for a public thing, in menu order", () => {
    expect(shareSurfaces("video")).toEqual([...SHARE_SURFACES]);
  });

  it("keeps a plan among people and a story to chat and the link", () => {
    expect(shareSurfaces("plan")).toEqual(["chat", "story", "copy", "system"]);
    expect(shareSurfaces("story")).toEqual(["chat", "copy"]);
  });

  it("does not offer a note into a note, nor a thread into a thread", () => {
    expect(shareSurfaces("note")).not.toContain("note");
    expect(shareSurfaces("thread")).not.toContain("thread");
  });

  it("leaves out what the device cannot do", () => {
    expect(shareSurfaces("video", (surface) => surface !== "system")).toEqual([
      "chat",
      "note",
      "story",
      "thread",
      "copy",
      "embed",
    ]);
  });

  it("offers a player for other sites only for what has one", () => {
    for (const kind of ["video", "short", "live"] as const)
      expect(shareSurfaces(kind)).toContain("embed");
    for (const kind of ["clip", "playlist", "channel", "place", "story"] as const)
      expect(shareSurfaces(kind)).not.toContain("embed");
  });
});

describe("embedCode", () => {
  const server = "https://tokuly.test";
  const answers = (status: number, body: object = {}) => {
    const fetched = vi.fn(async (_url: string) => new Response(JSON.stringify(body), { status }));
    vi.stubGlobal("fetch", fetched);
    return fetched;
  };
  afterEach(() => vi.unstubAllGlobals());

  it("is the frame the server names for the thing's page", async () => {
    const fetched = answers(200, { type: "video", html: "<iframe></iframe>" });
    const short = { type: common.SubjectType.SHORT, id: "s1" };
    expect(await embedCode(server, short)).toBe("<iframe></iframe>");
    expect(fetched).toHaveBeenCalledWith("https://tokuly.test/oembed?path=%2Fshorts%2Fs1");
  });

  it("is nothing for what not everybody may watch, and for what has no player", async () => {
    const video = { type: common.SubjectType.VIDEO, id: "v1" };
    answers(404);
    expect(await embedCode(server, video)).toBeNull();
    answers(200, { type: "link" });
    expect(await embedCode(server, video)).toBeNull();
    const fetched = answers(200);
    expect(await embedCode(server, { type: common.SubjectType.NOTE, id: "n1" })).toBeNull();
    expect(fetched).not.toHaveBeenCalled();
  });

  it("says when the server did not answer", async () => {
    answers(503);
    await expect(embedCode(server, { type: common.SubjectType.VIDEO, id: "v1" })).rejects.toThrow(
      "503",
    );
  });
});

describe("withSharedLink", () => {
  const url = "https://tokuly.test/watch/v1";
  it("starts an empty text with the link", () => {
    expect(withSharedLink("", url)).toBe(url);
  });
  it("puts the link under a draft, once", () => {
    expect(withSharedLink("みて！\n", url)).toBe(`みて！\n${url}`);
    expect(withSharedLink(`みて！\n${url}`, url)).toBe(`みて！\n${url}`);
  });
});
