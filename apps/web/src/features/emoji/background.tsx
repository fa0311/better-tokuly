import { useQueryClient } from "@tanstack/react-query";
import { hearEmoji } from "@tokuly/core/emoji";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { syncCatalog, syncCatalogAfterNow } from "./catalog";
import { bindUseReporting } from "./use";

/**
 * Runs while someone is signed in: keeps this browser's copy of the emoji
 * catalogue current (once at start, then whenever the server announces a
 * newer version, and again after the connection was down), and refreshes the
 * person's own submissions, imports and exports when the server pushes news
 * about them.
 */
export default function EmojiBackground() {
  const queryClient = useQueryClient();

  useEffect(() => {
    bindUseReporting(queryClient);
    return hearEmoji(realtime(), queryClient, {
      sync: syncCatalog,
      syncAfterNow: syncCatalogAfterNow,
    });
  }, [queryClient]);

  return null;
}
