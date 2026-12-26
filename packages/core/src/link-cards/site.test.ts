import { create, media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import embeds from "./embeds.json";
import { addressPreview, embedOf, firstPreview, pendingPreviewQuery, siteCard } from "./index";

const { CARD, NONE, PENDING } = media.LinkPreviewState;
const preview = (fields: Partial<Omit<media.LinkPreview, "$typeName" | "$unknown">>) =>
  create(media.LinkPreviewSchema, { url: "https://www.example.com/a/b?c=1", ...fields });

describe("the player of a link", () => {
  it("is known by the address, as the server knows it", () => {
    for (const { url, embed } of embeds.cases)
      expect([url, embedOf(url)]).toEqual([
        url,
        embed ? { provider: embed[0], id: embed[1] } : undefined,
      ]);
  });
});

describe("the card of a link to another site", () => {
  it("says where the link leads before the site was asked, and the same when nothing was found", () => {
    const words = { site: "example.com", title: "/a/b?c=1", detail: "", imageUrl: "", iconUrl: "" };
    expect(siteCard(preview({ state: PENDING }))).toMatchObject({ ...words, state: "pending" });
    expect(siteCard(preview({ state: NONE }))).toMatchObject({ ...words, state: "none" });
    expect(siteCard(preview({ url: "https://example.com/", state: NONE }))).toMatchObject({
      site: "example.com",
      title: "example.com",
    });
  });

  it("puts what the page says into the same lines", () => {
    const found = { title: "T", description: "D", siteName: "Example", imageUrl: "/i.webp" };
    expect(siteCard(preview({ ...found, state: CARD }))).toMatchObject({
      state: "card",
      site: "Example",
      title: "T",
      detail: "D",
      imageUrl: "/i.webp",
      player: undefined,
    });
    expect(siteCard(preview({ title: "T", state: CARD })).detail).toBe("www.example.com/a/b?c=1");
    expect(siteCard(preview({ description: "D", state: CARD })).title).toBe("/a/b?c=1");
  });

  it("shows a host in its own alphabet, the one the server sent for want of a name too", () => {
    const host = "xn--y8j6b9ett.xn--w8j2f.com";
    const wire = { url: `https://www.${host}/a`, siteName: host };
    expect(siteCard(preview({ ...wire, state: NONE })).site).toBe("とくりー.ゆき.com");
    expect(siteCard(preview({ ...wire, title: "T", state: CARD }))).toMatchObject({
      site: "とくりー.ゆき.com",
      detail: "www.とくりー.ゆき.com/a",
    });
  });

  it("has its player before the site was asked", () => {
    const card = siteCard(preview({ url: "https://youtu.be/dQw4w9WgXcQ", state: PENDING }));
    expect(card).toMatchObject({ site: "YouTube", player: { frame: "video" } });
    const song = "https://open.spotify.com/album/1DFixLWuPkv3KT3TnV35m3";
    expect(siteCard(preview({ url: song, state: PENDING })).player?.frame).toBe("audio");
  });
});

describe("a text the server has not seen", () => {
  it("has the preview the server will begin it with", () => {
    expect(firstPreview("見て https://Example.com/a#b と https://b.example/")).toMatchObject({
      url: "https://example.com/a",
      siteName: "example.com",
      state: PENDING,
    });
    expect(firstPreview("リンクなし")).toBeUndefined();
    expect(addressPreview(`https://example.com/${"a".repeat(2048)}`)).toBeUndefined();
  });
});

describe("a preview that nobody pushes the rest of", () => {
  const url = "https://example.com/a";
  const read = (getLinkPreview: () => Promise<unknown>) =>
    pendingPreviewQuery(() => ({ getLinkPreview }) as never, url).queryFn();

  it("is read from the server", async () => {
    const preview = { url, title: "見つかった" };
    expect(await read(async () => ({ preview }))).toBe(preview);
  });

  it("is the plain link when there is nothing, or no answer", async () => {
    for (const answer of [async () => ({}), async () => Promise.reject(new Error("busy"))])
      expect(await read(answer)).toMatchObject({ url, siteName: "example.com", state: NONE });
  });
});
