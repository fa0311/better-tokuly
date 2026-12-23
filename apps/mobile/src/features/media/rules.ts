import type { LocalMedia } from "./posts";

export type MediaKind = "image" | "video";

/** The editor's tools: what a surface lets people do before a picture or a video is added. */
export type EditTool = "crop" | "cutout" | "trim";

/**
 * What a surface takes, declared once and handed to `useAddMedia`, as on the web
 * (`apps/web/src/features/media/rules.ts`): the sheet shows it before anything is chosen, the
 * camera and the library offer only that, and the editor opens with these tools.
 */
export interface MediaRules {
  kinds: readonly MediaKind[];
  /** How many may be added now: the room left on the surface. */
  max: number;
  /** Width / height every picture is cropped to (a profile picture: 1, a banner: 3). */
  aspect?: number;
  /** The longest video, in seconds (the server's limit for the purpose: `useRecordingLimit`). */
  maxVideoSeconds?: number;
  /** The editor's tools; `[]` adds what was chosen as it is. Default: crop and cut-out for pictures, trim for videos. */
  tools?: readonly EditTool[];
  /** The camera the sheet's 撮る starts with. */
  facing?: "back" | "front";
}

export const DEFAULT_TOOLS: readonly EditTool[] = ["crop", "cutout", "trim"];

/** The tools of `rules` that apply to `media`: pictures the app can redraw, videos that can be cut. */
export function toolsFor(
  rules: MediaRules,
  media: Pick<LocalMedia, "kind" | "contentType">,
): EditTool[] {
  const tools = rules.tools ?? DEFAULT_TOOLS;
  if (media.kind === "image" && media.contentType !== "image/gif")
    return tools.filter((tool) => tool === "crop" || tool === "cutout");
  if (media.kind === "video") return tools.filter((tool) => tool === "trim");
  return [];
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

/** How the frame of `aspect` is described: 正方形, 横長 or 縦長. */
export function aspectShape(aspect: number): "square" | "wide" | "tall" {
  if (Math.abs(aspect - 1) < 0.01) return "square";
  return aspect > 1 ? "wide" : "tall";
}
