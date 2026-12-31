import type { QueryClient } from "@tanstack/query-core";
import { type chat, fromDate } from "@tokuly/api";
import type { AnswerKey } from "../answers";
import type { ClientSource } from "../query";
import type { CHAT_ANSWERS } from "./answers";
import { dropConversation, putAnswer } from "./conversation-cache";
import type { OwnersSwitch } from "./group-form";
import type { RequestStep } from "./request";
import { markRead, setMarkedUnread } from "./unread";

/** How long a mute lasts; `null` = until the person unmutes. */
export type MuteFor = number | null;

const HOUR = 3_600_000;

/** How long a conversation can be muted (`muteFor.<key>` names it). */
export const MUTE_CHOICES: { key: "hour" | "eightHours" | "day" | "forever"; forMs: MuteFor }[] = [
  { key: "hour", forMs: HOUR },
  { key: "eightHours", forMs: 8 * HOUR },
  { key: "day", forMs: 24 * HOUR },
  { key: "forever", forMs: null },
];

export interface ConversationActionsHost {
  queryClient: QueryClient;
  client: ClientSource<typeof chat.ConversationService>;
  /** The ways out of a group, which its voice room hears of too (`groupCalls` of `../spaces`). */
  group: {
    leave(conversationId: string): Promise<void>;
    close(conversationId: string): Promise<void>;
  };
  /**
   * Does the work, then says it (`said`), and resolves to whether it worked;
   * a failure is told to the person. An app with several accounts runs it as
   * the one that tapped.
   */
  attempt(work: () => Promise<void>, said?: () => void): Promise<boolean>;
  say(key: AnswerKey<typeof CHAT_ANSWERS>): void;
}

/**
 * What a member can do with a conversation as a whole: their preferences
 * (pin, mute, archive), marking read or unread, hiding, leaving, answering a
 * message request, how a group is run. Each action updates what the client
 * holds; the promise resolves to whether it worked.
 */
export function conversationActions({
  queryClient,
  client,
  group,
  attempt,
  say,
}: ConversationActionsHost) {
  /** A change that answers with the conversation as it is now. */
  const change = (
    { id }: chat.Conversation,
    write: () => Promise<{ conversation?: chat.Conversation }>,
    said?: () => void,
  ) =>
    attempt(async () => {
      await putAnswer(queryClient, id, write);
    }, said);

  const prefer = (
    conversation: chat.Conversation,
    wanted: { pinned?: boolean; muted?: boolean; mutedUntil?: Date; archived?: boolean },
    said: () => void,
  ) =>
    change(
      conversation,
      () =>
        client().updatePreferences({
          conversationId: conversation.id,
          pinned: wanted.pinned,
          muted: wanted.muted,
          mutedUntil: wanted.mutedUntil && fromDate(wanted.mutedUntil),
          archived: wanted.archived,
        }),
      said,
    );

  /** A write after which the conversation is no longer the viewer's to see. */
  const goingAway = ({ id }: chat.Conversation, write: () => Promise<unknown>, said: () => void) =>
    attempt(async () => {
      await write();
      dropConversation(queryClient, id);
    }, said);

  return {
    setPinned: (conversation: chat.Conversation, pinned: boolean) =>
      prefer(conversation, { pinned }, () => say(pinned ? "toast.kept" : "toast.unkept")),
    mute: (conversation: chat.Conversation, forMs: MuteFor) =>
      prefer(
        conversation,
        { muted: true, mutedUntil: forMs === null ? undefined : new Date(Date.now() + forMs) },
        () => say("toast.muted"),
      ),
    unmute: (conversation: chat.Conversation) =>
      prefer(conversation, { muted: false }, () => say("toast.unmuted")),
    setArchived: (conversation: chat.Conversation, archived: boolean) =>
      prefer(conversation, { archived }, () =>
        say(archived ? "toast.archived" : "toast.unarchived"),
      ),
    /** How long what is sent from now on stays (0: for good). */
    setDisappearing: (conversation: chat.Conversation, afterSeconds: number) =>
      change(conversation, () =>
        client().setDisappearing({ conversationId: conversation.id, afterSeconds }),
      ),
    /** How a group is run (`UpdateGroup`). */
    updateGroup: (
      conversation: chat.Conversation,
      wanted: Partial<
        Pick<
          chat.Conversation,
          "onlyManagersPost" | "membersHidden" | "slowModeSeconds" | "emoji" | OwnersSwitch
        >
      >,
    ) =>
      change(conversation, () =>
        client().updateGroup({ conversationId: conversation.id, ...wanted }),
      ),
    markRead: (conversation: chat.Conversation) =>
      attempt(() => markRead(queryClient, client, conversation.id)),
    markUnread: (conversation: chat.Conversation) =>
      attempt(() => setMarkedUnread(queryClient, client, conversation.id, true)),
    hide: (conversation: chat.Conversation, clearHistory: boolean) =>
      goingAway(
        conversation,
        () => client().hideConversation({ conversationId: conversation.id, clearHistory }),
        () => say(clearHistory ? "toast.cleared" : "toast.hidden"),
      ),
    leave: (conversation: chat.Conversation) =>
      attempt(
        () => group.leave(conversation.id),
        () => say("common:people.left"),
      ),
    /** Closes a group for everyone in it: its messages go with it. */
    close: (conversation: chat.Conversation) =>
      attempt(
        () => group.close(conversation.id),
        () => say("group.closed"),
      ),
    /**
     * Answers a message request, or takes back one's own (`requestSteps`). Declining is silent for the
     * sender, and taking back for who got it; both drop the conversation.
     */
    respond: (conversation: chat.Conversation, step: RequestStep) => {
      const { id: conversationId } = conversation;
      switch (step) {
        case "accept":
          return change(
            conversation,
            () => client().respondToRequest({ conversationId, accept: true }),
            () => say("toast.requestAccepted"),
          );
        case "decline":
          return goingAway(
            conversation,
            () => client().respondToRequest({ conversationId, accept: false }),
            () => say("toast.requestDeclined"),
          );
        case "withdraw":
          return goingAway(
            conversation,
            () => client().withdrawRequest({ conversationId }),
            () => say("toast.requestWithdrawn"),
          );
      }
    },
  };
}
