import type { Client } from "@connectrpc/connect";
import type { QueryClient } from "@tanstack/query-core";
import { errorReason, isNotFound, spaces } from "@tokuly/api";
import { pushTo, reread } from "../query";
import type { VoiceDoor, VoiceRoom } from "../voice";
import { answerHangout, answerSpace } from "./cache";
import {
  goneReason,
  markLeftHangout,
  markLeftSpace,
  whyOutsideHangout,
  whyOutsideSpace,
} from "./exit";
import { spacesKeys } from "./keys";
import { onStage } from "./model";

/** What a room or a hangout needs of the app it is entered from. */
interface Doorway<Service> {
  queryClient: QueryClient;
  /** As the account that enters, to the end. */
  service: Service;
  /** That account is still the one in use: what is answered after it left is dropped. */
  stands?(): boolean;
  onFailed(error: unknown): void;
}

export interface SpaceDoorway extends Doorway<Client<typeof spaces.SpaceService>> {
  /** The server put the person in already (they opened or started the room). */
  ready?: { credentials: spaces.AudioCredentials | undefined };
  /** Theirs and live, but not connected: they can come back in from its page. */
  onNotConnected(): void;
}

export type HangoutDoorway = Doorway<Client<typeof spaces.HangoutService>>;

/** Entering again was refused for good. */
const refused = (error: unknown) => isNotFound(error) || errorReason(error) === "BANNED_FROM_SPACE";

/** The way into a room, and out of it, for the voice session (`../voice`). */
export function spaceDoor(
  space: Pick<spaces.Space, "id" | "title" | "viewer">,
  { queryClient, service, stands = () => true, ready, onFailed, onNotConnected }: SpaceDoorway,
): VoiceDoor {
  const { id } = space;
  let first = ready;
  const seen = () => queryClient.getQueryData<spaces.Space | null>(spacesKeys.space(id));
  // Gone already (the room ended), or offline: the server drops a silent connection by itself.
  const tellLeft = () => service.leaveSpace({ spaceId: id }).catch(() => {});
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
      if (!stands()) return null;
      const role = response.me?.role ?? response.space?.viewer?.role;
      return {
        credentials: response.credentials,
        title: response.space?.title ?? space.title,
        mayTalk: role !== undefined && onStage(role),
      };
    },
    async leave() {
      if (stands()) markLeftSpace(queryClient, id);
      await tellLeft();
      if (stands()) void queryClient.invalidateQueries({ queryKey: spacesKeys.space(id) });
    },
    async whyOutside(cut) {
      const now = await answerSpace(queryClient, id, service.getSpace({ spaceId: id }));
      return whyOutsideSpace(now.space, cut);
    },
    refusal: (error) => (refused(error) ? goneReason("space") : null),
    failed(error) {
      if (!stands()) return;
      if (ready) return onNotConnected();
      onFailed(error);
      if (isNotFound(error))
        pushTo<spaces.Space | null>(queryClient, spacesKeys.space(id), () => null);
      else void reread(queryClient, [spacesKeys.space(id)]);
      // Entered on the server but never connected: do not stay inside as a ghost.
      void tellLeft();
    },
  };
}

/** The way into a hangout's voice, where everyone talks, and out of it. */
export function hangoutDoor(
  { id, name, emoji }: Pick<spaces.Hangout, "id" | "name" | "emoji">,
  { queryClient, service, stands = () => true, onFailed }: HangoutDoorway,
): VoiceDoor {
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
      return stands() ? { credentials, title: hangout?.name } : null;
    },
    async leave() {
      try {
        await service.leaveHangout({ hangoutId: id });
        if (stands()) markLeftHangout(queryClient, id);
      } catch {
        // Gone already (the hangout closed), or offline: nothing is left to leave.
      }
    },
    async whyOutside() {
      const now = await answerHangout(queryClient, id, service.getHangout({ hangoutId: id }));
      return whyOutsideHangout(now.hangout);
    },
    refusal: (error) => (refused(error) ? goneReason("hangout") : null),
    failed(error) {
      if (!stands()) return;
      onFailed(error);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.hangout(id) });
      void service.leaveHangout({ hangoutId: id }).catch(() => {});
    },
  };
}

/** The page of a room or a hangout, where the full view of what is heard lives; the same in both clients. */
export const venuePath = ({ kind, id }: Pick<VoiceRoom, "kind" | "id">): string =>
  kind === "space" ? `/spaces/${id}` : `/spaces/hangouts/${id}`;
