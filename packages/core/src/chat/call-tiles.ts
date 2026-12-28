import { chat, type common } from "@tokuly/api";

/** One person in the call, or the screen one of them shares, as every app draws it. */
export interface CallTile<Picture> {
  key: string;
  user: common.UserSummary | undefined;
  name: string;
  local: boolean;
  /** Drawn as in a mirror: one's own picture from a camera facing them. */
  mirrored: boolean;
  /** The picture to show: their camera, or the screen they share. */
  video: Picture | undefined;
  screen: boolean;
  micOn: boolean;
  speaking: boolean;
  /** Being rung: not in the room yet. */
  waiting: boolean;
}

/** What is read of LiveKit's participants; the client library is loaded only when a call starts. */
interface InRoom<Picture> {
  identity: string;
  name?: string;
  isMicrophoneEnabled: boolean;
  isSpeaking: boolean;
  getTrackPublication(source: string): { isMuted: boolean; track?: Picture } | undefined;
}

export interface CallRoom<Picture> {
  localParticipant: InRoom<Picture>;
  remoteParticipants: ReadonlyMap<string, InRoom<Picture>>;
}

/** LiveKit's track sources, by value. */
const CAMERA = "camera";
const SCREEN = "screen_share";

function pictureOf<Picture>(participant: InRoom<Picture>, source: string): Picture | undefined {
  const publication = participant.getTrackPublication(source);
  return publication && !publication.isMuted ? publication.track : undefined;
}

/**
 * The tiles of a call: everyone connected (shared screens first), then the people still being
 * rung. Without a `room` (not connected yet) only the viewer is there.
 */
export function callTiles<Picture>({
  room,
  call,
  me,
  frontCamera,
  nameOf,
}: {
  room: CallRoom<Picture> | undefined;
  call: chat.Call | undefined;
  me: common.UserSummary;
  /** The camera in use faces the viewer. */
  frontCamera: boolean;
  nameOf(user: common.UserSummary): string;
}): CallTile<Picture>[] {
  const still = {
    mirrored: false,
    video: undefined,
    screen: false,
    micOn: false,
    speaking: false,
  };
  const known = new Map(
    (call?.participants ?? []).flatMap(({ user }) => (user ? [[user.id, user] as const] : [])),
  );
  known.set(me.id, me);
  const tiles: CallTile<Picture>[] = [];
  const present = new Set([me.id]);
  if (room) {
    for (const participant of [room.localParticipant, ...room.remoteParticipants.values()]) {
      const { identity } = participant;
      const local = participant === room.localParticipant;
      const user = known.get(identity);
      present.add(identity);
      const base = {
        user,
        name: user ? nameOf(user) : participant.name || identity,
        local,
        micOn: participant.isMicrophoneEnabled,
        speaking: participant.isSpeaking,
        waiting: false,
      };
      const shared = pictureOf(participant, SCREEN);
      if (shared)
        tiles.unshift({
          ...base,
          key: `${identity}:screen`,
          video: shared,
          screen: true,
          mirrored: false,
        });
      tiles.push({
        ...base,
        key: identity,
        video: pictureOf(participant, CAMERA),
        screen: false,
        mirrored: local && frontCamera,
      });
    }
  } else {
    tiles.push({
      ...still,
      key: me.id,
      user: me,
      name: nameOf(me),
      local: true,
      waiting: false,
    });
  }
  for (const { user, state } of call?.participants ?? []) {
    if (!user || present.has(user.id) || state !== chat.CallParticipantState.RINGING) continue;
    tiles.push({
      ...still,
      key: user.id,
      user,
      name: nameOf(user),
      local: false,
      waiting: true,
    });
  }
  return tiles;
}

/** The big tile of the speaker view: a shared screen, else whoever talks, else the other person. */
export function mainTile<Picture>(
  tiles: readonly CallTile<Picture>[],
): CallTile<Picture> | undefined {
  const others = tiles.filter((tile) => !tile.local);
  return (
    others.find((tile) => tile.screen) ??
    tiles.find((tile) => tile.screen) ??
    others.find((tile) => tile.speaking && !tile.waiting) ??
    others.find((tile) => !tile.waiting) ??
    others[0] ??
    tiles[0]
  );
}
