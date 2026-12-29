import type { SurfaceRules } from "@tokuly/core/media";

/**
 * What a surface takes, declared once and handed to `useAddMedia`, as on the web
 * (`apps/web/src/features/media/rules.ts`): the sheet shows it before anything is chosen, the
 * camera and the library offer only that, and the editor opens with these tools.
 */
export interface MediaRules extends SurfaceRules {
  /** The camera the sheet's 撮る starts with. */
  facing?: "back" | "front";
}

/** The largest centred rectangle of `aspect` (width / height) inside `width` × `height`. */
export function centerCrop(
  width: number,
  height: number,
  aspect: number,
): { originX: number; originY: number; width: number; height: number } {
  const wide = width / height > aspect;
  const cropWidth = wide ? Math.round(height * aspect) : width;
  const cropHeight = wide ? height : Math.round(width / aspect);
  return {
    originX: Math.floor((width - cropWidth) / 2),
    originY: Math.floor((height - cropHeight) / 2),
    width: cropWidth,
    height: cropHeight,
  };
}
