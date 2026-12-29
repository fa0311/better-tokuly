import type { QueryClient } from "@tanstack/react-query";
import type { spaces } from "@tokuly/api";
import { hangoutDoor, onStage, type SpaceDoorway, spaceDoor } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import type { ExitReason } from "@tokuly/core/voice";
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

/** `ready`: the server put the person in already (they opened or started the room). */
const intoSpace = (
  queryClient: QueryClient,
  space: Pick<spaces.Space, "id" | "title" | "viewer">,
  ready?: SpaceDoorway["ready"],
) =>
  spaceDoor(space, {
    queryClient,
    service: spaceClient(),
    ready,
    onFailed: fail,
    onNotConnected: () => say(SPACES_ANSWERS, "toast.connectFailed"),
  });

/** Enters a live room as whatever the person is there (host, co-host, listener). */
export async function enterSpace(
  queryClient: QueryClient,
  space: Pick<spaces.Space, "id" | "title">,
): Promise<boolean> {
  return (await voice.mayLeaveFor({ kind: "space", id: space.id }))
    ? voice.enter(intoSpace(queryClient, { ...space, viewer: undefined }))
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
  await voice.enter(intoSpace(queryClient, space, { credentials }));
}

/** Enters a hangout's voice room; everyone inside can talk, so the microphone opens. */
export async function enterHangout(
  queryClient: QueryClient,
  hangout: Pick<spaces.Hangout, "id" | "name" | "emoji">,
): Promise<boolean> {
  return (await voice.mayLeaveFor({ kind: "hangout", id: hangout.id }))
    ? voice.enter(hangoutDoor(hangout, { queryClient, service: hangoutClient(), onFailed: fail }))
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
