import type { QueryClient } from "@tanstack/query-core";
import { chat, type common, spaces } from "@tokuly/api";
import { rereadOnWelcome, type TopicFrame, type WelcomingConnection } from "../query";
import type { ExitReason } from "../voice";
import { applyGroupEvent, applySpacesEvent } from "./cache";
import { ELSEWHERE_WINDOW_MS, exitReasonOf } from "./exit";
import { spacesKeys } from "./keys";
import { onStage } from "./model";

/** What this needs of an app's realtime client. */
export interface RoomsConnection extends WelcomingConnection {
  onFrame(listener: (frame: TopicFrame) => void): () => void;
  isSubscribed(topic: string): boolean;
  start(): void;
}

/** What the server decided about the person, handed to the app's voice session and said in its own way. */
export interface RoomsListener {
  /** Where this session is right now. */
  active(): { kind: string; id: string; mayTalk?: boolean } | null;
  /** A burst arrived, the app's own ones too (`Bursts.heard`). */
  burst(burst: { spaceId: string; emoji: string; nonce: string }): void;
  /** The person may talk now, or is back among the listeners, in the room this session is in. */
  roleChanged(spaceId: string, role: spaces.SpaceRole): void;
  outOfSpace(spaceId: string, reason: ExitReason): void;
  outOfHangout(groupId: string, reason: ExitReason): void;
  /** A moderator muted them. */
  muted(): void;
  /** Asked onto the stage of a room. */
  invited(spaceId: string, by: common.UserSummary | undefined): void;
}

/**
 * Keeps loaded rooms, those of groups too, current from the realtime connection, and tells what the server decided about
 * the person (promoted, muted, removed, the room over), until the returned function is called.
 */
export function hearRooms(
  queryClient: QueryClient,
  connection: RoomsConnection,
  myId: string,
  listener: RoomsListener,
): () => void {
  /** When this person was last seen entering a room other than this session's. */
  let enteredElsewhereAt = 0;
  const isIn = (kind: string, id: string) => {
    const active = listener.active();
    return active?.kind === kind && active.id === id;
  };

  const heard = (event: spaces.SpacesEvent["event"]) => {
    switch (event.case) {
      case "participantUpdated": {
        const { spaceId, participant } = event.value;
        if (participant?.user?.id !== myId) break;
        // Inside another room on another device: this one is about to be left.
        if (!isIn("space", spaceId)) enteredElsewhereAt = Date.now();
        // The role this session holds is the one to compare with; caches come and go.
        else if (listener.active()?.mayTalk !== onStage(participant.role))
          listener.roleChanged(spaceId, participant.role);
        break;
      }
      case "participantLeft":
        if (event.value.userId === myId)
          listener.outOfSpace(event.value.spaceId, exitReasonOf(event.value.reason));
        break;
      case "spaceUpdated": {
        const { space } = event.value;
        if (
          space?.state === spaces.SpaceState.ENDED ||
          space?.state === spaces.SpaceState.CANCELLED
        )
          listener.outOfSpace(space.id, "ended");
        break;
      }
      case "speakerMuted":
        if (event.value.userId === myId && event.value.mutedById !== myId) listener.muted();
        break;
      case "stageInvitation":
        if (event.value.invited) listener.invited(event.value.spaceId, event.value.invitedBy);
        break;
      case "groupRoomUpdated":
        if (event.value.room?.closed) listener.outOfHangout(event.value.room.groupId, "closed");
        break;
      case "groupRoomPresence": {
        const { user, inside, groupId } = event.value;
        if (user?.id !== myId) break;
        if (inside) {
          if (!isIn("hangout", groupId)) enteredElsewhereAt = Date.now();
          break;
        }
        // Out of the voice room without having left here: the server gave the connection up, unless this person was
        // just seen entering somewhere else.
        const elsewhere = Date.now() - enteredElsewhereAt < ELSEWHERE_WINDOW_MS;
        listener.outOfHangout(groupId, elsewhere ? "elsewhere" : "lost");
        break;
      }
      default:
        break;
    }
    applySpacesEvent(queryClient, event, myId);
  };

  const off = connection.onFrame(({ body }) => {
    if (body.case === "chat") {
      // Who is in a group, and whether it is there at all, is the chat's to say.
      const { event } = body.value as chat.ChatEvent;
      applyGroupEvent(queryClient, event);
      if (
        event.case === "conversationRemoved" &&
        event.value.reason !== chat.ConversationRemovalReason.HIDDEN
      )
        listener.outOfHangout(event.value.conversationId, "closed");
    } else if (body.case === "spaces") {
      const { event } = body.value as spaces.SpacesEvent;
      if (event.case === "reaction") listener.burst(event.value);
      else heard(event);
    }
  });
  // What changed while the connection was down was not announced: the lists on screen (rooms of groups, rooms live and
  // upcoming, friends in rooms) are read again. A followed room reads itself and its participants again when its topic is
  // back (`FollowedRooms`).
  const stop = rereadOnWelcome(
    queryClient,
    connection,
    [spacesKeys.all],
    (key) =>
      (key[1] === "space" || key[1] === "participants") &&
      connection.isSubscribed(`space:${String(key[2])}`),
  );
  connection.start();
  return () => {
    off();
    stop();
  };
}
