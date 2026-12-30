import type { VersionMismatch } from "@tokuly/api";
import { useStore } from "zustand";
import { versionNotice } from "#/lib/deploy";

/** Whether there is a newer build than this page's: a reload is due. */
export function useNewBuild(): boolean {
  return useStore(versionNotice, (state) => state.newBuild || state.mismatch === "CLIENT_OUTDATED");
}

/** Which side has to be updated, while the page has to say so (`lib/deploy.ts`). */
export function useVersionNotice(): VersionMismatch | undefined {
  return useStore(versionNotice, (state) => state.mismatch);
}
