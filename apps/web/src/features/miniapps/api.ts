import { useQuery } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { accountOf, personId } from "@tokuly/core/chat";
import { listed } from "@tokuly/core/format";
import { miniAppQueries } from "@tokuly/core/miniapps";
import type { NameOf } from "#/components/identity";
import { api } from "#/lib/api";

export { dev };

export const NS = "miniapps";

export const miniAppClient = () => api().service(dev.MiniAppService);
export const paymentClient = () => api().service(dev.AppPaymentService);
export const reviewClient = () => api().service(dev.MiniAppReviewService);
export const messageClient = () => api().service(chat.MessageService);
export const conversationClient = () => api().service(chat.ConversationService);

/**
 * The conversation a mini app was opened from, as far as the caller may see
 * it: where a card would go.
 */
export function useConversation(conversationId: string) {
  return useQuery({
    queryKey: ["miniapps", "conversation", conversationId],
    queryFn: async () =>
      (await conversationClient().getConversation({ conversationId })).conversation,
    enabled: Boolean(conversationId),
  });
}

/** What a conversation is called: a group's name, or the other people in it. */
export function conversationName(
  language: string,
  conversation: chat.Conversation | undefined,
  myId: string | undefined,
  nameOf: NameOf,
): string {
  if (!conversation) return "";
  if (conversation.name) return conversation.name;
  return listed(
    language,
    conversation.members
      .filter((member) => personId(member) !== myId)
      .map((member) => nameOf({ user: accountOf(member) })),
  );
}

/** A mini app as the caller opens it, with what they granted it: the approved copy, or their own draft. */
export function useMiniApp(appId: string, draft = false) {
  return useQuery({ ...miniAppQueries.app(miniAppClient, appId, draft), enabled: Boolean(appId) });
}

export { localized } from "@tokuly/core/quest";
