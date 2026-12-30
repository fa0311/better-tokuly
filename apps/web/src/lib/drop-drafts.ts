import type { DraftedKind } from "@tokuly/core/drafts/gone";
import { useSessionStore } from "#/stores/session";
import { loadModule } from "./load-module";

/**
 * Called where this page learns that something is gone for good, not only out of public view: what was
 * being written to it goes too (`./drafts-over`).
 */
export function dropDraftsOf(kind: DraftedKind, id: string): void {
  const { state } = useSessionStore.getState();
  const userId = state.status === "signedIn" ? state.me.user?.id : undefined;
  if (userId)
    loadModule(
      () => import("./drafts-over"),
      (drafts) => drafts.dropDrafts(userId, kind, id),
    );
}
