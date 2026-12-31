import type { media } from "@tokuly/api";
import {
  type EditTool,
  type MediaKind,
  recordingLimit,
  type SurfaceRules,
  toolsFor as toolsOf,
} from "@tokuly/core/media";

export type Facing = "environment" | "user";

/**
 * What a surface takes, declared once and handed to `useAddMedia`: the sheet shows it before
 * anything is chosen, the camera and the library offer only that, and the editor opens with these
 * tools.
 */
export interface MediaRules extends SurfaceRules {
  /**
   * Narrows the kinds to these types or extensions (`image/png`, `.mkv`), as a file input's
   * `accept` reads them, where the server takes only some.
   */
  types?: readonly string[];
  /** Also offer ファイル: any file at all (chat). */
  files?: boolean;
  /** The frame is shown rounded, as a profile picture is everywhere. */
  round?: boolean;
  /** The editor's tools for what our own camera took, where they differ: it keeps to the limits already. */
  takenTools?: readonly EditTool[];
  /** The camera the general camera starts with. */
  facing?: Facing;
}

/** How much longer than its limit a video may be, in seconds, before it has to be cut. */
export const OVER_LIMIT = 0.5;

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
export const toolsFor = (rules: MediaRules, file: Blob): EditTool[] =>
  toolsOf(rules, { kind: kindOf(file), contentType: file.type });
