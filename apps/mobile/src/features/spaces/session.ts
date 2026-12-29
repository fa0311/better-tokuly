import type { QueryClient } from "@tanstack/react-query";
import { errorReason, isNotFound, spaces } from "@tokuly/api";
import {
  answerHangout,
  answerSpace,
  goneReason,
  markLeftHangout,
  markLeftSpace,
  onStage,
  rememberSpace,
  spacesKeys,
  whyOutsideHangout,
  whyOutsideSpace,
} from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import type { ExitReason, VoiceDoor } from "@tokuly/core/voice";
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

/** Entering again was refused for good. */
const refused = (error: unknown) => isNotFound(error) || errorReason(error) === "BANNED_FROM_SPACE";

const spaceService = (account: Account) => account.api.service(spaces.SpaceService);
const hangoutService = (account: Account) => account.api.service(spaces.HangoutService);

/** `ready`: the server put the person in already (they opened or started the room). */
function spaceDoor(
  queryClient: QueryClient,
  account: Account,
  space: Pick<spaces.Space, "id" | "title" | "viewer">,
  ready?: { credentials: spaces.AudioCredentials | undefined },
): VoiceDoor {
  const { id } = space;
  const service = spaceService(account);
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
      const response = await answerSpace(queryClient, id, service.joinSpace({ spaceId: id }));
      if (!isActive(account)) return null;
      const role = response.me?.role ?? response.space?.viewer?.role;
      return {
        credentials: response.credentials,
        title: response.space?.title ?? space.title,
        mayTalk: role !== undefined && onStage(role),
      };
    },
    async leave() {
      if (isActive(account)) markLeftSpace(queryClient, id);
      // Gone already (the room ended), or offline: the server drops a silent connection by itself.
      await service.leaveSpace({ spaceId: id }).catch(() => {});
      if (isActive(account)) void queryClient.invalidateQueries({ queryKey: spacesKeys.space(id) });
    },
    async whyOutside(cut) {
      const { space } = await answerSpace(queryClient, id, service.getSpace({ spaceId: id }));
      return whyOutsideSpace(space, cut);
    },
    refusal: (error) => (refused(error) ? goneReason("space") : null),
    failed(error) {
      if (!isActive(account)) return;
      // The room is live and the person's: they can come back in from its screen.
      if (ready) return say(SPACES_ANSWERS, "toast.connectFailed");
      fail(error);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.space(id) });
      // Entered on the server but never connected: do not stay inside as a ghost.
      void service.leaveSpace({ spaceId: id }).catch(() => {});
    },
  };
}

function hangoutDoor(
  queryClient: QueryClient,
  account: Account,
  { id, name, emoji }: Pick<spaces.Hangout, "id" | "name" | "emoji">,
): VoiceDoor {
  const service = hangoutService(account);
  return {
    room: { kind: "hangout", id, title: name, emoji },
    mayTalk: true,
    opensMicrophone: () => true,
    async enter() {
      const { credentials, hangout } = await answerHangout(
        queryClient,
        id,
        service.joinHangout({ hangoutId: id }),
      );
      return isActive(account) ? { credentials, title: hangout?.name } : null;
    },
    async leave() {
      try {
        await service.leaveHangout({ hangoutId: id });
        if (isActive(account)) markLeftHangout(queryClient, id);
      } catch {
        // Gone already (the hangout closed), or offline: nothing is left to leave.
      }
    },
    async whyOutside() {
      const { hangout } = await answerHangout(
        queryClient,
        id,
        service.getHangout({ hangoutId: id }),
      );
      return whyOutsideHangout(hangout);
    },
    refusal: (error) => (refused(error) ? goneReason("hangout") : null),
    failed(error) {
      if (!isActive(account)) return;
      fail(error);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.hangout(id) });
      void service.leaveHangout({ hangoutId: id }).catch(() => {});
    },
  };
}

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
  return voice.enter(spaceDoor(queryClient, account, { ...space, viewer: undefined }));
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
  await voice.enter(spaceDoor(queryClient, account, space, { credentials }));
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
  return account ? voice.enter(hangoutDoor(queryClient, account, hangout)) : false;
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
