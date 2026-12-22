import { createFileRoute } from "@tanstack/react-router";
import { OverlayPreviewScreen } from "#/features/live/overlay/preview-screen";

/**
 * `/overlay/preview`: how a widget would look, for the app's widget settings (a web view there).
 * Like `/overlay/<token>` it is nothing but the widget on a transparent page, outside the
 * signed-in layout; a token is random and never this word.
 */
export const Route = createFileRoute("/overlay/preview")({
  ssr: false,
  headers: () => ({ "X-Robots-Tag": "noindex, nofollow" }),
  head: () => ({
    meta: [{ title: "Tokuly overlay" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: OverlayPreviewScreen,
});
