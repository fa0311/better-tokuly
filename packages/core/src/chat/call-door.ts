import type { Client } from "@connectrpc/connect";
import type { QueryClient } from "@tanstack/query-core";
import { chat, errorReason, isNotFound } from "@tokuly/api";
import type { VoiceDoor } from "../voice";
import { patchConversation, readConversation } from "./conversation-cache";

/** What a call needs of the app it runs in. */
export interface CallDoorway {
  queryClient: QueryClient;
  /** As the account that starts or takes the call, to its end. */
  service: Client<typeof chat.CallService>;
  /** The call as the server now has it. */
  onCall(call: chat.Call): void;
  /** Asked before the server hears of the call, so nobody waits in it for an answer to a question. */
  microphone(): Promise<boolean>;
  /** The camera is wanted, and nothing speaks against it so far. */
  camera: boolean;
  /** They have left where they were for it: an incoming call stops ringing. */
  onTaken?(): void;
  /** It is over, and not by this person's hand. */
  onOver(): void;
  onFailed(error: unknown): void;
}

/** The call to join, or the conversation to start one in. */
export interface CallWanted {
  /** None: a new one, which rings the others. */
  id?: string;
  conversationId: string;
  video: boolean;
}

/** The way into a call, and out of it, for the voice session (`../voice`). */
export function callDoor(wanted: CallWanted, at: CallDoorway): VoiceDoor {
  const { queryClient, service } = at;
  const { conversationId, video } = wanted;
  let id = wanted.id ?? "";
  let left = false;
  let asked: Promise<boolean> | undefined;
  let microphone = false;
  let startedByMe = !id;

  const tellLeft = () =>
    id ? service.leaveCall({ callId: id }).then(ignore, ignore) : Promise.resolve();

  /** Starts one, or joins the one somebody else started in the same moment. */
  async function answer() {
    if (id) return service.joinCall({ callId: id });
    try {
      return await service.startCall({ conversationId, video });
    } catch (error) {
      const running = readConversation(queryClient, conversationId)?.activeCallId;
      if (errorReason(error) !== "CALL_IN_PROGRESS" || !running) throw error;
      startedByMe = false;
      return service.joinCall({ callId: running });
    }
  }

  return {
    room: {
      kind: "call",
      id,
      title: "",
      emoji: "",
      call: { conversationId, video, startedByMe },
    },
    mayTalk: true,
    opensMicrophone: () => microphone,
    opensCamera: () => at.camera,
    async enter() {
      if (!asked) {
        at.onTaken?.();
        asked = at.microphone();
      }
      microphone = await asked;
      if (left) return null;
      const { call, credentials } = await answer();
      if (call) {
        id = call.id;
        at.onCall(call);
        patchConversation(queryClient, call.conversationId, (conversation) =>
          conversation.activeCallId === call.id
            ? conversation
            : { ...conversation, activeCallId: call.id },
        );
      }
      if (left) {
        // Hung up before the call existed: take it back.
        void tellLeft();
        return null;
      }
      return {
        id,
        call: { conversationId, video, startedByMe },
        credentials: credentials && { ...credentials, canPublish: true },
      };
    },
    async leave() {
      left = true;
      await tellLeft();
    },
    async whyOutside() {
      const { call } = await service.getCall({ callId: id });
      return !call || call.state === chat.CallState.ENDED ? "ended" : null;
    },
    refusal: (error) => (isNotFound(error) || errorReason(error) === "CALL_ENDED" ? "ended" : null),
    failed(error) {
      left = true;
      // The call exists but could not be connected to: nobody waits for a ghost in it.
      void tellLeft();
      at.onFailed(error);
    },
    over(reason, told) {
      left = true;
      if (reason === "lost") void tellLeft();
      if (!told) at.onOver();
    },
  };
}

function ignore() {}
