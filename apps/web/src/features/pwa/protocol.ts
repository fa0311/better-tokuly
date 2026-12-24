import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { checkForUpdate, useWorker } from "./service-worker";

/**
 * The realtime gateway refuses a page built for another version of the API: the server was updated
 * underneath it. The page is behind, exactly as when a newer version of the app waits, so the same
 * "new version" toast offers the reload.
 */
export function useProtocolWatch(): void {
  useEffect(
    () =>
      realtime().onVersionMismatch((mismatch) => {
        if (mismatch !== "CLIENT_OUTDATED") return;
        useWorker.setState({ outdated: true });
        // Fetch the new version now, so that the reload lands in it.
        void checkForUpdate();
      }),
    [],
  );
}
