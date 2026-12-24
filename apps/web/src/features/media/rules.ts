import type { media } from "@tokuly/api";
import { recordingLimit } from "@tokuly/core/media";

export type MediaKind = "image" | "video";

/** The editor's tools: what a surface lets people do to a picture or a video before it is added. */
export type EditTool = "crop" | "cutout" | "trim";

export type Facing = "environment" | "user";

/**
 * What a surface takes, declared once and handed to `useAddMedia`: the sheet shows it before
 * anything is chosen, the camera and the library offer only that, and the editor opens with these
 * tools.
 */
export interface MediaRules {
  /** What may be taken with the camera or chosen from the library. */
  kinds: readonly MediaKind[];
  /**
   * Narrows the kinds to these types or extensions (`image/png`, `.mkv`), as a file input's
   * `accept` reads them, where the server takes only some.
   */
  types?: readonly string[];
  /** Also offer ファイル: any file at all (chat). */
  files?: boolean;
  /** How many may be added now: the room left on the surface. */
  max: number;
  /** Width / height every picture is cropped to (a profile picture: 1, a banner: 3). */
  aspect?: number;
  /** The frame is shown rounded, as a profile picture is everywhere. */
  round?: boolean;
  /**
   * The longest video, in seconds; a video purpose gives the server's limit for it
   * (`videoLimitOf`).
   */
  maxVideoSeconds?: number;
  /** The editor's tools; `[]` adds what was chosen as it is. Default: crop and cut-out for pictures, trim for videos. */
  tools?: readonly EditTool[];
  /** The editor's tools for what our own camera took, where they differ: it keeps to the limits already. */
  takenTools?: readonly EditTool[];
  /** The camera the general camera starts with. */
  facing?: Facing;
}

export const DEFAULT_TOOLS: readonly EditTool[] = ["crop", "cutout", "trim"];

/** The longest video of `purpose` as the server states it, for `MediaRules.maxVideoSeconds`. */
export function videoLimitOf(purpose: media.AssetPurpose): number | undefined {
  return recordingLimit(purpose);
}

/** The `accept` of the library's file input for `rules`. */
export function acceptOf(rules: Pick<MediaRules, "kinds" | "types">): string {
  return (rules.types ?? rules.kinds.map((kind) => `${kind}/*`)).join(",");
}

/** Whether `file` is one of `types`, read as a file input's `accept`. */
function matches(types: readonly string[], file: Blob): boolean {
  const name = file instanceof File ? file.name.toLowerCase() : "";
  return types.some((type) => {
    if (type.startsWith(".")) return name.endsWith(type.toLowerCase());
    if (type.endsWith("/*")) return file.type.startsWith(type.slice(0, -1));
    return file.type === type;
  });
}

/** What a file is, by its type: a picture, a video, or anything else. */
export function kindOf(file: Blob): MediaKind | "file" {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  return "file";
}

/** Whether the surface takes `file`. */
export function admits(rules: MediaRules, file: Blob): boolean {
  if (rules.files) return true;
  if (rules.types) return matches(rules.types, file);
  const kind = kindOf(file);
  return kind !== "file" && rules.kinds.includes(kind);
}

/** The tools of `rules` that apply to `file`. */
export function toolsFor(rules: MediaRules, file: Blob): EditTool[] {
  const tools = rules.tools ?? DEFAULT_TOOLS;
  const kind = kindOf(file);
  // Pictures the browser cannot draw (an animated GIF would lose its motion) are added as they are.
  if (kind === "image" && file.type !== "image/gif" && file.type !== "image/svg+xml")
    return tools.filter((tool) => tool === "crop" || tool === "cutout");
  if (kind === "video") return tools.filter((tool) => tool === "trim");
  return [];
}

/** How the frame of `aspect` is described: 正方形, 横長 or 縦長. */
export function aspectShape(aspect: number): "square" | "wide" | "tall" {
  if (Math.abs(aspect - 1) < 0.01) return "square";
  return aspect > 1 ? "wide" : "tall";
}
