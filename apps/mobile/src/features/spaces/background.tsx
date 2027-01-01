import { useQueryClient } from "@tanstack/react-query";
import { EXIT_SAID, hearRooms, onStage, STAGE_TOAST } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { pageOpens } from "@tokuly/core/spaces/joining";
import { router, usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { nameAsGiven } from "#/components/identity";
import { useMe } from "#/features/session/store";
import { useVoice, voice } from "#/features/voice/session";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { MiniPlayer } from "./mini-player";
import { bursts } from "./reactions";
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
  const path = usePathname();
  page.current = path;
  // A press on 入る is over once the person goes to another screen.
  useEffect(() => pageOpens(path), [path]);

  useEffect(() => {
    if (!myId) return;
    return hearRooms(queryClient, realtime(), myId, {
      active: () => useVoice.getState().active,
      burst: bursts.heard,
      roleChanged: (spaceId, role) => {
        roleChanged(spaceId, role);
        say(
          SPACES_ANSWERS,
          onStage(role) ? "toast.youAreOnStage" : "toast.backToAudience",
          {},
          { id: STAGE_TOAST },
        );
      },
      outOfSpace: putOutOfSpace,
      outOfHangout: (groupId, reason) => voice.putOutside("hangout", groupId, reason),
      muted: () => say(SPACES_ANSWERS, "toast.mutedByModerator"),
      invited: (spaceId, by) => {
        // On the room's page the invitation is a banner with its buttons.
        if (page.current === `/spaces/${spaceId}`) return;
        say(
          SPACES_ANSWERS,
          "toast.stageInvite",
          { name: nameAsGiven({ user: by }) },
          { step: () => router.push(`/spaces/${spaceId}`) },
        );
      },
    });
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
