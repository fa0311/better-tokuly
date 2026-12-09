import { onDemand } from "#/components/on-demand";

/** The cut-out editor, loaded when first shown (`editor/cutout-editor.tsx`), a spinner in its place until then. */
export const CutoutEditor = onDemand(
  () => import("./editor/cutout-editor").then((module) => module.CutoutEditor),
  "notice",
  "spinner",
);
