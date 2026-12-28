import { chat, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { callTiles, mainTile } from "./call-tiles";

const person = (identity: string, pictures: Record<string, string> = {}, isSpeaking = false) => ({
  identity,
  isMicrophoneEnabled: true,
  isSpeaking,
  getTrackPublication: (source: string) =>
    pictures[source] ? { isMuted: false, track: pictures[source] } : undefined,
});
const call = create(chat.CallSchema, {
  participants: [
    { user: { id: "a" }, state: chat.CallParticipantState.JOINED },
    { user: { id: "b" }, state: chat.CallParticipantState.JOINED },
    { user: { id: "c" }, state: chat.CallParticipantState.RINGING },
  ],
});
const me = create(chat.CallParticipantSchema, { user: { id: "me" } }).user!;
const tilesOf = (...others: ReturnType<typeof person>[]) =>
  callTiles({
    room: {
      localParticipant: person("me", { camera: "mine" }),
      remoteParticipants: new Map(others.map((other) => [other.identity, other])),
    },
    call,
    me,
    frontCamera: true,
    nameOf: ({ id }) => id,
  });

describe("the tiles of a call", () => {
  it("are shared screens, who is connected and who is still rung", () => {
    const tiles = tilesOf(person("a"), person("b", { screen_share: "slides", camera: "b" }));
    expect(tiles.map((tile) => tile.key)).toEqual(["b:screen", "me", "a", "b", "c"]);
    expect(tiles.map((tile) => tile.waiting)).toEqual([false, false, false, false, true]);
    expect(tiles[1]).toMatchObject({ mirrored: true, video: "mine" });
  });

  it("put a shared screen first, then who talks, then somebody else", () => {
    const talking = person("b", {}, true);
    expect(mainTile(tilesOf(person("a", { screen_share: "x" }), talking))?.key).toBe("a:screen");
    expect(mainTile(tilesOf(person("a"), talking))?.key).toBe("b");
    expect(mainTile(tilesOf(person("a")))?.key).toBe("a");
    expect(mainTile(tilesOf())?.key).toBe("c");
  });
});
