import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { EXIT_SAID, hearRooms, onStage, STAGE_TOAST } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { useEffect } from "react";
import { useNameOf } from "#/components/identity";
import { useVoice, voice } from "#/features/voice";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { useMe } from "#/stores/session";

import { bursts, useSpaceTopic } from "./live";
import { MiniPlayer } from "./mini-player";
import { putOutOfSpace, roleChanged } from "./session";

/**
 * Runs while someone is signed in: keeps loaded rooms, those of groups too, current
 * from the realtime connection, tells the audio session what the server
 * decided about the person (promoted, muted, removed, the room over), and
 * shows the mini player of the room they are inside.
 */
export default function SpacesBackground() {
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const router = useRouter();
  const myId = useMe()?.user?.id ?? "";
  const activeSpaceId = useVoice((state) =>
    state.active?.kind === "space" ? state.active.id : undefined,
  );
  // The room keeps being followed while the person is elsewhere in the app.
  useSpaceTopic(activeSpaceId);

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
        if (router.state.location.pathname.replace(/\/+$/, "") === `/spaces/${spaceId}`) return;
        say(
          SPACES_ANSWERS,
          "toast.stageInvite",
          { name: nameOf({ user: by }) },
          { step: () => void router.navigate({ to: "/spaces/$spaceId", params: { spaceId } }) },
        );
      },
    });
  }, [queryClient, router, myId]);

  // Being put outside is said wherever the person is; the venue's page then shows the details.
  useEffect(() => {
    return useVoice.subscribe((state, previous) => {
      const exit = state.exit;
      if (!exit || (previous.exit?.kind === exit.kind && previous.exit.id === exit.id)) return;
      say(SPACES_ANSWERS, EXIT_SAID[exit.reason]);
    });
  }, []);

  return <MiniPlayer />;
}
