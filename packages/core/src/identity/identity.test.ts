import { describe, expect, it } from "vitest";
import { faceTint, identityOf, PERSONA_COLORS, personaColor, sameAuthor } from "./index";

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

describe("a persona", () => {
  const persona = {
    id: "p1",
    handle: "",
    displayName: "のんびりギツネ",
    verified: false,
    bot: false,
  };

  it("is an emoji on one of the colours, and a gone one is neither", () => {
    const shown = { ...persona, persona: { emoji: "🦊", color: 3 } as never };
    expect(identityOf({ user: shown })?.persona).toEqual({ emoji: "🦊", color: 3 });
    expect(identityOf({ user: { ...shown, deleted: true } })?.persona).toBeUndefined();
    expect(identityOf({ user })?.persona).toBeUndefined();
    expect(personaColor(3)).toBe(PERSONA_COLORS[3]);
    expect(personaColor(99)).toBe(PERSONA_COLORS[0]);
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
});
