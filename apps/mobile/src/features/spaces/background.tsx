import { useQueryClient } from "@tanstack/react-query";
import { chat, spaces } from "@tokuly/api";
import { rereadOnWelcome } from "@tokuly/core/query";
import {
  applyGroupEvent,
  applySpacesEvent,
  ELSEWHERE_WINDOW_MS,
  EXIT_SAID,
  exitReasonOf,
  onStage,
  STAGE_TOAST,
  spacesKeys,
} from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { router, usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { nameAsGiven } from "#/components/identity";
import { useMe } from "#/features/session/store";
import { useVoice, voice } from "#/features/voice/session";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { MiniPlayer } from "./mini-player";
import { emitBurst, isOwnBurst } from "./reactions";
import { putOutOfSpace, roleChanged } from "./session";
import { useSpaceTopic } from "./topic";

/**
 * Runs while someone is signed in: keeps loaded rooms, those of groups too, current
 * from the realtime connection, draws the emoji bursts of others, and tells
 * the audio session what the server decided about the person (promoted,
 * removed, the room over). The room they are inside stays followed wherever
 * they are in the app, and its mini player is over every other screen.
 */
export default function SpacesBackground() {
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const activeSpaceId = useVoice((state) =>
    state.active?.kind === "space" ? state.active.id : undefined,
  );
  useSpaceTopic(activeSpaceId);
  const page = useRef("");
  page.current = usePathname();

  useEffect(() => {
    if (!myId) return;
    const client = realtime();
    /** When this person was last seen entering a venue other than this session's. */
    let enteredElsewhereAt = 0;
    const off = client.onFrame((frame) => {
      if (frame.body.case === "chat") {
        // Who is in a group, and whether it is there at all, is the chat's to say.
        const { event } = frame.body.value;
        applyGroupEvent(queryClient, event);
        if (
          event.case === "conversationRemoved" &&
          event.value.reason !== chat.ConversationRemovalReason.HIDDEN
        )
          voice.putOutside("hangout", event.value.conversationId, "closed");
        return;
      }
      if (frame.body.case !== "spaces") return;
      const event = frame.body.value.event;
      const active = useVoice.getState().active;
      switch (event.case) {
        case "reaction":
          if (!isOwnBurst(event.value.nonce))
            emitBurst({ spaceId: event.value.spaceId, emoji: event.value.emoji });
          return;
        case "participantUpdated": {
          const { spaceId, participant } = event.value;
          if (participant?.user?.id !== myId) break;
          // Inside another room on another device: this one is about to be left.
          if (active?.kind !== "space" || active.id !== spaceId) {
            enteredElsewhereAt = Date.now();
            break;
          }
          const now = onStage(participant.role);
          if (active.mayTalk === now) break;
          roleChanged(spaceId, participant.role);
          say(
            SPACES_ANSWERS,
            now ? "toast.youAreOnStage" : "toast.backToAudience",
            {},
            { id: STAGE_TOAST },
          );
          break;
        }
        case "participantLeft":
          if (event.value.userId === myId)
            putOutOfSpace(event.value.spaceId, exitReasonOf(event.value.reason));
          break;
        case "spaceUpdated": {
          const space = event.value.space;
          if (
            space &&
            (space.state === spaces.SpaceState.ENDED || space.state === spaces.SpaceState.CANCELLED)
          )
            putOutOfSpace(space.id, "ended");
          break;
        }
        case "speakerMuted":
          if (event.value.userId === myId && event.value.mutedById !== myId)
            say(SPACES_ANSWERS, "toast.mutedByModerator");
          break;
        case "stageInvitation": {
          const { spaceId, invited, invitedBy } = event.value;
          // On the room's page the invitation is a banner with its buttons.
          if (!invited || page.current === `/spaces/${spaceId}`) break;
          say(
            SPACES_ANSWERS,
            "toast.stageInvite",
            { name: nameAsGiven({ user: invitedBy }) },
            { step: () => router.push(`/spaces/${spaceId}`) },
          );
          break;
        }
        case "groupRoomUpdated":
          if (event.value.room?.closed)
            voice.putOutside("hangout", event.value.room.groupId, "closed");
          break;
        case "groupRoomPresence": {
          if (event.value.user?.id !== myId) break;
          if (event.value.inside) {
            if (active?.kind !== "hangout" || active.id !== event.value.groupId)
              enteredElsewhereAt = Date.now();
            break;
          }
          // Out of the voice room without having left here: the server gave the connection up,
          // unless this person was just seen entering somewhere else.
          const elsewhere = Date.now() - enteredElsewhereAt < ELSEWHERE_WINDOW_MS;
          voice.putOutside("hangout", event.value.groupId, elsewhere ? "elsewhere" : "lost");
          break;
        }
        default:
          break;
      }
      applySpacesEvent(queryClient, event, myId);
    });
    // What changed while the connection was down was not announced: the lists on screen
    // (rooms of groups, rooms live and upcoming, friends in rooms) are read again. A followed room reads
    // itself and its participants again when its topic is back (`useSpaceTopic`).
    const stop = rereadOnWelcome(
      queryClient,
      client,
      [spacesKeys.all],
      (key) =>
        (key[1] === "space" || key[1] === "participants") &&
        client.isSubscribed(`space:${String(key[2])}`),
    );
    client.start();
    return () => {
      off();
      stop();
    };
  }, [queryClient, myId]);

  // Being put outside is said wherever the person is; the venue's page then shows the details.
  useEffect(
    () =>
      useVoice.subscribe(({ exit }, { exit: before }) => {
        if (!exit || (before?.kind === exit.kind && before.id === exit.id)) return;
        say(SPACES_ANSWERS, EXIT_SAID[exit.reason]);
      }),
    [],
  );

  return <MiniPlayer />;
}
