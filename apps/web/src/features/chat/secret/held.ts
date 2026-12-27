/**
 * What this browser holds of secret talks, for the pages that only name a conversation: small enough
 * for each of them. All that fills it is in `talk.ts`, which loads when there is something to fill.
 */
import type { chat } from "@tokuly/api";
import { calledIn, noSecrets, type SecretState } from "@tokuly/secret-talk/state";
import { useCallback } from "react";
import { create } from "zustand";
import { loadModule } from "#/lib/load-module";

export const useSecret = create<SecretState>(noSecrets);

let loading = false;

function readNames(myId: string): void {
  if (loading) return;
  loading = true;
  loadModule(
    () => import("./talk"),
    ({ secretTalks }) => {
      loading = false;
      secretTalks.readNames(myId);
    },
  );
}

/**
 * A conversation with the name this browser knows for it: the server has none for a secret group. The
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
