import { decodeOverlayDraft, OVERLAY_DRAFT } from "@tokuly/core/live";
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
 * not (`OverlayDraft`). Nothing of anyone is on it: it draws what whoever opened it hands over.
 */
export function OverlayPreviewScreen() {
  const encoded = useSyncExternalStore(onDraft, draft);
  const widget = useMemo(() => decodeOverlayDraft(encoded), [encoded]);
  if (!widget) return null;
  return (
    <div data-testid="overlay-sample">
      <style>{`${WIDGET_BASE_CSS}\n${widget.css}`}</style>
      <SampleWidget settings={widget.settings} />
    </div>
  );
}
