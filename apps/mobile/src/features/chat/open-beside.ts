import { router } from "expo-router";
import { createContext, useContext } from "react";

/** The conversation open beside the list, and how the list opens another in its place. */
export const OpenBeside = createContext<{ id: string; open(conversationId: string): void } | null>(
  null,
);

/** Goes to a conversation from the list: in the pane beside it, else over it. */
export function useGoToChat(): (conversationId: string) => void {
  const beside = useContext(OpenBeside);
  return (id) =>
    beside ? beside.open(id) : router.push({ pathname: "/chat/[id]", params: { id } });
}

/** Whether this conversation is the one open beside the list. */
export const useIsBeside = (conversationId: string) =>
  useContext(OpenBeside)?.id === conversationId;
