import { useQueryClient } from "@tanstack/react-query";
import { errorReason } from "@tokuly/api";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { create } from "zustand";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { showMessage } from "./data";

/** A message to bring on screen in its conversation, asked from a screen over it (search, pins, media). */
interface JumpStore {
  target: { conversationId: string; messageId: string } | null;
  ask(conversationId: string, messageId: string): void;
  done(): void;
}

export const useJump = create<JumpStore>((set) => ({
  target: null,
  ask: (conversationId, messageId) => set({ target: { conversationId, messageId } }),
  done: () => set({ target: null }),
}));

/**
 * "トークで見る", as the web's `jumpTo`: the window around the message is
 * read when the timeline does not hold it, then the conversation comes back
 * on screen and scrolls to it.
 */
export function useOpenInChat(conversationId: string) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  return (messageId: string) =>
    showMessage(queryClient, conversationId, messageId)
      .then(() => {
        useJump.getState().ask(conversationId, messageId);
        router.dismissTo({ pathname: "/chat/[id]", params: { id: conversationId } });
      })
      .catch((error) =>
        toast.error(
          errorReason(error) === "MESSAGE_NOT_FOUND"
            ? t("message.notAvailable")
            : errorMessage(error, { namespace: "chat" }),
        ),
      );
}
