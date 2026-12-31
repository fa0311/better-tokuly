import { create, spaces, toMillis } from "@tokuly/api";

/**
 * Rooms, those of groups too, as plain values: who is on stage, what an event changes.
 * Nothing here touches the network or React, so it is what the tests pin down.
 */

const Role = spaces.SpaceRole;

/** Host, co-hosts and speakers: the people who may talk. */
export function onStage(role: spaces.SpaceRole): boolean {
  return role >= Role.SPEAKER;
}

/** The host and co-hosts. */
export function isModerator(role: spaces.SpaceRole): boolean {
  return role >= Role.COHOST;
}

/** What somebody is in a room, as the clients name it. */
export type StageRole = "host" | "cohost" | "speaker" | "listener";

export function stageRole(role: spaces.SpaceRole): StageRole {
  if (role === Role.HOST) return "host";
  if (role === Role.COHOST) return "cohost";
  return role === Role.SPEAKER ? "speaker" : "listener";
}

/** Tags as people type them ("#部活, ゲーム  雑談") → what the API takes. */
export function parseTags(input: string): string[] {
  const tags = input
    .split(/[\s,、，]+/)
    .map((tag) => tag.replace(/^[#＃]+/, "").trim())
    .filter(Boolean);
  return [...new Set(tags)];
}

/** Host first, then co-hosts, then speakers in the order they came. */
export function sortStage(stage: spaces.SpaceParticipant[]): spaces.SpaceParticipant[] {
  return [...stage].sort((a, b) => b.role - a.role || toMillis(a.joinedAt) - toMillis(b.joinedAt));
}

/** The room after someone came on stage, changed role or stepped down. */
export function withParticipant(
  space: spaces.Space,
  participant: spaces.SpaceParticipant,
  myId: string,
): spaces.Space {
  const userId = participant.user?.id ?? "";
  const others = space.stage.filter((entry) => entry.user?.id !== userId);
  const stage = onStage(participant.role) ? sortStage([...others, participant]) : others;
  const host = participant.role === Role.HOST && participant.user ? participant.user : space.host;
  const viewer =
    space.viewer && userId === myId
      ? {
          ...space.viewer,
          inside: true,
          role: participant.role,
          handRaised: Boolean(participant.handRaisedAt),
          // Pushes never carry the invitation; coming on stage answers it.
          stageInvited: onStage(participant.role) ? false : space.viewer.stageInvited,
        }
      : space.viewer;
  return { ...space, stage, host, viewer };
}

/**
 * The audience while somebody looks at it, of whom the ones in `places` (their IDs) were drawn: everybody stays where
 * they are and who comes in stands at the end. The server has raised hands first, so that the first page has them.
 */
export function inTheirPlaces(
  audience: readonly spaces.SpaceParticipant[],
  places: readonly string[],
): spaces.SpaceParticipant[] {
  const place = ({ user }: spaces.SpaceParticipant) => {
    const at = places.indexOf(user?.id ?? "");
    return at < 0 ? places.length : at;
  };
  return [...audience].sort((a, b) => place(a) - place(b));
}

/** Why a room is over, by the name of its words (`ended.reason` of `spaces`). */
export function whyOver(space: Pick<spaces.Space, "state" | "endReason">) {
  switch (space.endReason) {
    case spaces.SpaceEndReason.MODERATION:
      return "moderation";
    case spaces.SpaceEndReason.HOST_ENDED:
      return space.state === spaces.SpaceState.CANCELLED ? "cancelled" : "hostEnded";
    case spaces.SpaceEndReason.NEVER_STARTED:
      return "neverStarted";
    case spaces.SpaceEndReason.EMPTY:
      return "empty";
    default:
      return "hostLeft";
  }
}

/** The room after someone left it. */
export function withoutParticipant(
  space: spaces.Space,
  userId: string,
  myId: string,
): spaces.Space {
  const viewer =
    space.viewer && userId === myId
      ? { ...space.viewer, inside: false, handRaised: false, stageInvited: false }
      : space.viewer;
  return { ...space, stage: space.stage.filter((entry) => entry.user?.id !== userId), viewer };
}

export function withCounts(space: spaces.Space, counts: spaces.SpaceCounts): spaces.Space {
  return {
    ...space,
    listenerCount: counts.listenerCount,
    speakerCount: counts.speakerCount,
    handCount: counts.handCount,
    peakListeners: counts.peakListeners,
  };
}

/**
 * A pushed room over the one that is loaded. Pushes carry no `viewer` and no
 * friends, so the caller's own relation is kept and brought in line with the
 * stage (a handed-over room changes the caller's role).
 */
export function mergeSpace(
  loaded: spaces.Space | undefined,
  pushed: spaces.Space,
  myId: string,
): spaces.Space {
  if (!loaded) return pushed;
  const mine = pushed.stage.find((entry) => entry.user?.id === myId);
  const live = pushed.state === spaces.SpaceState.LIVE;
  const viewer = loaded.viewer && {
    ...loaded.viewer,
    inside: live && loaded.viewer.inside,
    role: mine
      ? mine.role
      : loaded.viewer.inside && onStage(loaded.viewer.role) && live
        ? Role.LISTENER
        : loaded.viewer.role,
  };
  return { ...pushed, viewer, friendsInside: loaded.friendsInside };
}

/** A pushed group's room over the loaded one: whether its notices are muted is the caller's own. */
export function mergeGroupRoom(
  loaded: spaces.GroupRoom,
  pushed: spaces.GroupRoom,
): spaces.GroupRoom {
  return { ...pushed, muted: loaded.muted };
}

/** A group's room after someone entered or left it; whoever came first leads. */
export function withPresence(
  room: spaces.GroupRoom,
  { user, inside }: spaces.GroupRoomPresence,
  now: spaces.GroupRoomPerson["since"],
): spaces.GroupRoom {
  const others = room.inside.filter((person) => person.user?.id !== user?.id);
  if (!inside) return { ...room, inside: others };
  if (others.length < room.inside.length) return room;
  return {
    ...room,
    inside: [...others, create(spaces.GroupRoomPersonSchema, { user, since: now })],
    lastActiveAt: now,
  };
}

/** How long a room ran, in whole minutes (at least one). */
export function minutesOf(space: spaces.Space): number {
  const started = toMillis(space.startedAt);
  const ended = toMillis(space.endedAt);
  if (!started || !ended) return 0;
  return Math.max(1, Math.round((ended - started) / 60_000));
}
