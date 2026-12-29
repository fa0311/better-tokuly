import type { QueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import {
  answerSpace,
  hangoutDoor,
  onStage,
  rememberSpace,
  type SpaceDoorway,
  spaceDoor,
} from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import type { ExitReason } from "@tokuly/core/voice";
import { toast } from "#/components/toast";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { voice } from "#/features/voice/session";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

/**
 * The doors of this area to the voice session (`#/features/voice/session`): how a person gets into
 * a room or a hangout, and out of it. There is at most one at a time; the server holds a person to
 * one, too. A door belongs to the account that opened it: every request is made with that
 * account's API, and what is answered after it left is dropped.
 */
const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));

const spaceService = (account: Account) => account.api.service(spaces.SpaceService);

/** `ready`: the server put the person in already (they opened or started the room). */
const intoSpace = (
  queryClient: QueryClient,
  account: Account,
  space: Pick<spaces.Space, "id" | "title" | "viewer">,
  ready?: SpaceDoorway["ready"],
) =>
  spaceDoor(space, {
    queryClient,
    service: spaceService(account),
    stands: () => isActive(account),
    ready,
    onFailed: fail,
    onNotConnected: () => say(SPACES_ANSWERS, "toast.connectFailed"),
  });

/** The account that goes on to `to`, once the person has said that they leave where they are for it. */
async function accountFor(to: { kind: "space" | "hangout"; id?: string }): Promise<Account | null> {
  const account = currentAccount();
  if (!account || !(await voice.mayLeaveFor(to)) || !isActive(account)) return null;
  return account;
}

/** Enters a live room as whatever the person is there (host, co-host, listener). */
export async function enterSpace(
  queryClient: QueryClient,
  space: Pick<spaces.Space, "id" | "title">,
): Promise<boolean> {
  const account = await accountFor({ kind: "space", id: space.id });
  if (!account) return false;
  return voice.enter(intoSpace(queryClient, account, { ...space, viewer: undefined }));
}

/**
 * Puts the person on air as a host: `call` starts their upcoming room or creates one on the spot,
 * and the session connects with the credentials it answers with. Resolves to the room, or `null`
 * when it did not happen. A room created on the spot is stored as it is (`isNew`: nothing reads it
 * yet); a started one is the caller's answer to store (`answerSpace`).
 */
async function goLive(
  queryClient: QueryClient,
  isNew: boolean,
  id: string | undefined,
  call: (
    service: ReturnType<typeof spaceService>,
  ) => Promise<{ space?: spaces.Space; credentials?: spaces.AudioCredentials }>,
): Promise<spaces.Space | null> {
  const account = await accountFor({ kind: "space", id });
  if (!account) return null;
  let response: Awaited<ReturnType<typeof call>>;
  try {
    response = await call(spaceService(account));
  } catch (error) {
    if (isActive(account)) throw error;
    return null;
  }
  const { space, credentials } = response;
  if (!isActive(account) || !space) return null;
  if (isNew) rememberSpace(queryClient, space);
  await voice.enter(intoSpace(queryClient, account, space, { credentials }));
  return space;
}

/** Starts the person's own upcoming room and connects to it as its host. */
export function startSpace(queryClient: QueryClient, spaceId: string) {
  return goLive(queryClient, false, spaceId, (service) =>
    answerSpace(queryClient, spaceId, service.startSpace({ spaceId })),
  ).catch((error) => {
    fail(error);
    return null;
  });
}

/** Opens a room right now, with the person as its host; rejects with the refusal, which the form says. */
export function createSpaceNow(
  queryClient: QueryClient,
  made: Pick<spaces.CreateSpaceRequest, "title" | "audience" | "tags" | "language" | "inviteeIds">,
) {
  return goLive(queryClient, true, undefined, (service) => service.createSpace(made));
}

/** Enters a hangout's voice room; everyone inside can talk, so the microphone opens. */
export async function enterHangout(
  queryClient: QueryClient,
  hangout: Pick<spaces.Hangout, "id" | "name" | "emoji">,
): Promise<boolean> {
  const account = await accountFor({ kind: "hangout", id: hangout.id });
  return account
    ? voice.enter(
        hangoutDoor(hangout, {
          queryClient,
          service: account.api.service(spaces.HangoutService),
          stands: () => isActive(account),
          onFailed: fail,
        }),
      )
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
