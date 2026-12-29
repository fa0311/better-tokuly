import { useQueryClient } from "@tanstack/react-query";
import { hearEmoji } from "@tokuly/core/emoji";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";
import { useAfterFirstScreen } from "#/seams/background";
import { syncCatalog, syncCatalogAfterNow } from "./catalog";
import { bindUseReporting } from "./data";

/**
 * Runs while someone is signed in: keeps the phone's copy of the emoji
 * catalogue current and hears of the person's own emoji (`hearEmoji`), once
 * the first screen is up.
 */
export default function EmojiBackground() {
  const queryClient = useQueryClient();
  const firstScreenUp = useAfterFirstScreen();
  useEffect(() => {
    bindUseReporting(queryClient);
    return () => bindUseReporting(undefined);
  }, [queryClient]);
  useEffect(() => {
    if (!firstScreenUp) return;
    return hearEmoji(realtime(), queryClient, {
      sync: syncCatalog,
      syncAfterNow: syncCatalogAfterNow,
    });
  }, [queryClient, firstScreenUp]);
  return null;
}
