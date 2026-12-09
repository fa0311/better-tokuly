import { common, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { faceTint, faceUrl, identityOf, sameAuthor } from "./index";

const user = { id: "u1", handle: "aoi", displayName: "あおい", verified: true, bot: false };
const channel = { id: "c1", handle: "aoi_ch", name: "あおいch", verified: false };

describe("identityOf", () => {
  it("reads a person", () => {
    expect(identityOf({ user })).toMatchObject({ kind: "user", name: "あおい", verified: true });
  });

  it("falls back to the handle when there is no display name", () => {
    expect(identityOf({ user: { ...user, displayName: "" } })?.name).toBe("aoi");
  });

  it("reads a channel", () => {
    expect(identityOf({ channel })).toMatchObject({
      kind: "channel",
      name: "あおいch",
      bot: false,
    });
  });

  it("shows an author's channel when it acted as one, else the person", () => {
    expect(identityOf({ author: { user, channel } })?.kind).toBe("channel");
    expect(identityOf({ author: { user } })?.kind).toBe("user");
    expect(identityOf({ author: {} })).toBeUndefined();
    expect(identityOf({})).toBeUndefined();
  });

  it("drops the name, picture and marks of a deleted account", () => {
    const gone = identityOf({
      user: { ...user, deleted: true, bot: true, avatar: { url: "x" } as never },
    });
    expect(gone).toMatchObject({ name: "", verified: false, bot: false, deleted: true });
    expect(gone?.image).toBeUndefined();
  });
});

describe("sameAuthor", () => {
  it("matches the same channel, or the same person writing as themselves", () => {
    expect(sameAuthor({ user, channel }, { channel })).toBe(true);
    expect(sameAuthor({ user }, { user, channel })).toBe(false);
    expect(sameAuthor({ user }, { user })).toBe(true);
    expect(sameAuthor({ user }, undefined)).toBe(false);
  });
});

describe("a face", () => {
  it("keeps one fallback colour per ID", () => {
    expect(faceTint("u1", 7)).toBe(faceTint("u1", 7));
    expect(faceTint("u1", 7)).toBeLessThan(7);
    const tints = ["u1", "u2", "u3", "u4", "u5"].map((id) => faceTint(id, 7));
    expect(new Set(tints).size).toBeGreaterThan(1);
  });

  it("takes the smallest stored picture that covers it, else the original", () => {
    const image = create(common.ImageSchema, {
      url: "/m/full.webp",
      variants: [
        { size: 512, url: "/m/512.webp" },
        { size: 96, url: "/m/96.webp" },
        { size: 192, url: "/m/192.webp" },
      ],
    });
    expect(faceUrl(image, 44, 2)).toBe("/m/96.webp");
    expect(faceUrl(image, 44, 3)).toBe("/m/192.webp");
    expect(faceUrl(image, 96, 6)).toBe("/m/full.webp");
    expect(faceUrl(undefined, 44, 2)).toBeUndefined();
    expect(faceUrl(create(common.ImageSchema, {}), 44, 2)).toBeUndefined();
  });
});
