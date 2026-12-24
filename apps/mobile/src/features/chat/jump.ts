import { useQueryClient } from "@tanstack/react-query";
import { errorReason } from "@tokuly/api";
import { router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { create } from "zustand";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { showMessage } from "./data";
import { useGoToChat } from "./open-beside";

/** A message to bring on screen in its conversation, asked from a screen over it (search, pins, media) or the chat list. */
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

/** Reads the window around a message when the timeline does not hold it, asks for the message and goes there. */
function useShowMessage() {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  // One at a time: a second press while the first is read would open the conversation twice.
  const showing = useRef(false);
  return async (conversationId: string, messageId: string, go: () => void) => {
    if (showing.current) return;
    showing.current = true;
    try {
      await showMessage(queryClient, conversationId, messageId);
      useJump.getState().ask(conversationId, messageId);
      go();
    } catch (error) {
      toast.error(
        errorReason(error) === "MESSAGE_NOT_FOUND"
          ? t("message.notAvailable")
          : errorMessage(error, { namespace: "chat" }),
      );
    } finally {
      showing.current = false;
    }
  };
}

/**
 * "トークで見る" on a screen over the conversation (its search, pins, media), as the web's `jumpTo`:
 * the conversation comes back on screen and scrolls to the message.
 */
export function useOpenInChat(conversationId: string) {
  const show = useShowMessage();
  return (messageId: string) =>
    show(conversationId, messageId, () =>
      router.dismissTo({ pathname: "/chat/[id]", params: { id: conversationId } }),
    );
}

/** From outside the conversation (the chat list's search): it opens at the message, and back returns here. */
export function useOpenAtMessage() {
  const show = useShowMessage();
  const goTo = useGoToChat();
  return (conversationId: string, messageId: string) =>
    show(conversationId, messageId, () => goTo(conversationId));
}
