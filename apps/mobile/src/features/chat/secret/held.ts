/**
 * What this phone holds of secret talks, for the screens that only name a conversation. All that
 * fills it is in `talk.ts`.
 */
import type { chat } from "@tokuly/api";
import { calledIn, noSecrets, type SecretState } from "@tokuly/secret-talk/state";
import { useCallback } from "react";
import { create } from "zustand";

export const useSecret = create<SecretState>(noSecrets);

function readNames(myId: string): void {
  void import("./talk").then(({ secretTalks }) => secretTalks.readNames(myId));
}

/**
 * A conversation with the name this phone knows for it: the server has none for a secret group. The
 * first one asked about has the kept names read; until they are, the group is called by its members.
 */
export function useCalled(): (conversation: chat.Conversation, myId: string) => chat.Conversation {
  const names = useSecret((state) => state.names);
  const read = useSecret((state) => state.namesRead);
  return useCallback(
    (conversation, myId) => calledIn(names, conversation, read ? undefined : () => readNames(myId)),
    [names, read],
  );
}
