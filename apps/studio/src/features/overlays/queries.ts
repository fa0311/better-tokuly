import { useQuery } from "@tanstack/react-query";
import { liveQueries } from "@tokuly/core/live";
import { overlayClient } from "#/lib/api";

/** A channel's OBS widgets. The answers carry their secret URLs: not kept once the screen is left. */
export function useOverlays(channelId: string) {
  return useQuery(liveQueries.overlays(overlayClient, channelId));
}

/** The styles a widget can start from; they change only with the server. */
export function useOverlayPresets() {
  return useQuery(liveQueries.overlayPresets(overlayClient));
}
