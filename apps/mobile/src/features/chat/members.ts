import { useInfiniteQuery } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { everybodyIn, hasMoreMembers, membersQuery } from "@tokuly/core/chat/contents";
import { useMemo } from "react";
import { conversationClient } from "./data";

/** The members of a conversation (owner first, then admins, then by join time), paged. */
export function useMembers(conversationId: string, enabled = true) {
  return useInfiniteQuery({ ...membersQuery(conversationClient, conversationId), enabled });
}

const NOBODY: chat.Person[] = [];

/** Everybody in a secret talk, as far as they are known (`everybodyIn`). */
export function useSecretPeople(conversation: chat.Conversation | undefined): chat.Person[] {
  const members = conversation?.members ?? NOBODY;
  const listed = useMembers(conversation?.id ?? "", hasMoreMembers(conversation)).data;
  return useMemo(() => everybodyIn(members, listed?.pages), [listed, members]);
}
