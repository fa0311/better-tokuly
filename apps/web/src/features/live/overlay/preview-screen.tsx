import { decodeOverlayDraft, OVERLAY_DRAFT, overlayCss } from "@tokuly/core/live";
import { useMemo, useSyncExternalStore } from "react";
import { SampleWidget } from "./sample";
import { WIDGET_BASE_CSS } from "./widgets";

const draft = () => (window as unknown as Record<string, unknown>)[OVERLAY_DRAFT];
const onDraft = (changed: () => void) => {
  window.addEventListener(OVERLAY_DRAFT, changed);
  return () => window.removeEventListener(OVERLAY_DRAFT, changed);
};

/**
 * `/overlay/preview`: a widget with made-up content, as the form in the app holds it, saved or
 * not (`OverlayDraft`). Nothing of anyone is on it.
 *
 * The draft comes only from script in this page, which the app's web view runs. It must never be
 * read from what a link or another site can set (the address, a message, storage): this page is on
 * the site's own origin, and would draw a stranger's words and CSS there.
 */
export function OverlayPreviewScreen() {
  const encoded = useSyncExternalStore(onDraft, draft);
  const widget = useMemo(() => decodeOverlayDraft(encoded), [encoded]);
  if (!widget) return null;
  return (
    <div data-testid="overlay-sample">
      <style>{`${WIDGET_BASE_CSS}\n${overlayCss(widget.presetCss, widget.customCss)}`}</style>
      <SampleWidget settings={widget.settings} />
    </div>
  );
}
