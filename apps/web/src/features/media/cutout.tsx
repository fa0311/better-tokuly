import { onDemand } from "#/components/on-demand";

/** The cut-out editor, loaded when first shown (`editor/cutout-editor.tsx`). */
export const CutoutEditor = onDemand(
  () => import("./editor/cutout-editor").then((module) => module.CutoutEditor),
  "notice",
);
