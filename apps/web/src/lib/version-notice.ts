import type { VersionMismatch } from "@tokuly/api";
import { useStore } from "zustand";
import { versionNotice } from "#/lib/deploy";

/** Which side has to be updated, while the page has to say so (`lib/deploy.ts`). */
export function useVersionNotice(): VersionMismatch | undefined {
  return useStore(versionNotice, (state) => state.mismatch);
}
