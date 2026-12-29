import type { QueryClient } from "@tanstack/react-query";
import { errorReason, isNotFound, spaces } from "@tokuly/api";
import { pushTo, reread } from "@tokuly/core/query";
import {
  answerHangout,
  answerSpace,
  goneReason,
  markLeftHangout,
  markLeftSpace,
  onStage,
  spacesKeys,
  whyOutsideHangout,
  whyOutsideSpace,
} from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import type { ExitReason, VoiceDoor } from "@tokuly/core/voice";
import { toast } from "sonner";
import { voice } from "#/features/voice";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { hangoutClient, spaceClient } from "./api";

/**
 * The doors of this area to the voice session (`#/features/voice`): how a person gets into a room
 * or a hangout, and out of it. There is at most one at a time; the server holds a person to one, too.
 */
const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));

/** Entering again was refused for good. */
const refused = (error: unknown) => isNotFound(error) || errorReason(error) === "BANNED_FROM_SPACE";

/** `ready`: the server put the person in already (they opened or started the room). */
function spaceDoor(
  queryClient: QueryClient,
  space: Pick<spaces.Space, "id" | "title" | "viewer">,
  ready?: { credentials: spaces.AudioCredentials | undefined },
): VoiceDoor {
  const { id } = space;
  let first = ready;
  const seen = () => queryClient.getQueryData<spaces.Space | null>(spacesKeys.space(id));
  return {
    room: { kind: "space", id, title: space.title, emoji: "" },
    mayTalk: Boolean(ready),
    opensMicrophone: () => false,
    hosting: () => (seen() ?? space).viewer?.role === spaces.SpaceRole.HOST,
    async enter() {
      if (first) {
        const { credentials } = first;
        first = undefined;
        return { credentials };
      }
      const response = await answerSpace(queryClient, id, spaceClient().joinSpace({ spaceId: id }));
      const role = response.me?.role ?? response.space?.viewer?.role;
      return {
        credentials: response.credentials,
        title: response.space?.title ?? space.title,
        mayTalk: role !== undefined && onStage(role),
      };
    },
    async leave() {
      markLeftSpace(queryClient, id);
      // Gone already (the room ended): there is nothing left to leave.
      await spaceClient()
        .leaveSpace({ spaceId: id })
        .catch(() => {});
      void queryClient.invalidateQueries({ queryKey: spacesKeys.space(id) });
    },
    async whyOutside(cut) {
      const { space } = await answerSpace(queryClient, id, spaceClient().getSpace({ spaceId: id }));
      return whyOutsideSpace(space, cut);
    },
    refusal: (error) => (refused(error) ? goneReason("space") : null),
    failed(error) {
      // The room exists and is the person's: they can come back in from its page.
      if (ready) return say(SPACES_ANSWERS, "toast.connectFailed");
      fail(error);
      if (isNotFound(error))
        pushTo<spaces.Space | null>(queryClient, spacesKeys.space(id), () => null);
      else void reread(queryClient, [spacesKeys.space(id)]);
      // Entered on the server but never connected: do not stay inside as a ghost.
      void spaceClient()
        .leaveSpace({ spaceId: id })
        .catch(() => {});
    },
  };
}

function hangoutDoor(
  queryClient: QueryClient,
  { id, name, emoji }: Pick<spaces.Hangout, "id" | "name" | "emoji">,
): VoiceDoor {
  return {
    room: { kind: "hangout", id, title: name, emoji },
    mayTalk: true,
    opensMicrophone: () => true,
    async enter() {
      const { credentials } = await answerHangout(
        queryClient,
        id,
        hangoutClient().joinHangout({ hangoutId: id }),
      );
      return { credentials };
    },
    async leave() {
      try {
        await hangoutClient().leaveHangout({ hangoutId: id });
        markLeftHangout(queryClient, id);
      } catch {
        // Gone already (the hangout closed): there is nothing left to leave.
      }
    },
    async whyOutside() {
      const { hangout } = await answerHangout(
        queryClient,
        id,
        hangoutClient().getHangout({ hangoutId: id }),
      );
      return whyOutsideHangout(hangout);
    },
    refusal: (error) => (refused(error) ? goneReason("hangout") : null),
    failed(error) {
      fail(error);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.hangout(id) });
      void hangoutClient()
        .leaveHangout({ hangoutId: id })
        .catch(() => {});
    },
  };
}

/** Enters a live room as whatever the person is there (host, co-host, listener). */
export async function enterSpace(
  queryClient: QueryClient,
  space: Pick<spaces.Space, "id" | "title">,
): Promise<boolean> {
  return (await voice.mayLeaveFor({ kind: "space", id: space.id }))
    ? voice.enter(spaceDoor(queryClient, { ...space, viewer: undefined }))
    : false;
}

/**
 * Connects to a room the server just put the person in (created on the spot, or started), once
 * `voice.mayLeaveFor` was asked. The room is the caller's to store: as an answer when it was
 * started (`answerSpace`), as new when it was created (`rememberSpace`).
 */
export async function adoptSpace(
  queryClient: QueryClient,
  space: spaces.Space,
  credentials: spaces.AudioCredentials | undefined,
): Promise<void> {
  await voice.enter(spaceDoor(queryClient, space, { credentials }));
}

/** Enters a hangout's voice room; everyone inside can talk, so the microphone opens. */
export async function enterHangout(
  queryClient: QueryClient,
  hangout: Pick<spaces.Hangout, "id" | "name" | "emoji">,
): Promise<boolean> {
  return (await voice.mayLeaveFor({ kind: "hangout", id: hangout.id }))
    ? voice.enter(hangoutDoor(queryClient, hangout))
    : false;
}

let endingMyself = "";

/** The person is about to end this room themselves: its end is then no news to them. */
export function expectEnd(spaceId: string): void {
  endingMyself = spaceId;
}

/** The server said the person is outside of a room (an event). */
export function putOutOfSpace(spaceId: string, reason: ExitReason): void {
  voice.putOutside("space", spaceId, reason, reason === "ended" && endingMyself === spaceId);
}

/** The person's role in the room they are in changed. */
export function roleChanged(spaceId: string, role: spaces.SpaceRole): void {
  const at = voice.current();
  if (at?.kind === "space" && at.id === spaceId) voice.setMayTalk(onStage(role));
}
