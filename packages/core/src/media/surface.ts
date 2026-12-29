import type { i18n as I18n, TFunction } from "i18next";
import { durationLimit } from "../errors";

export type MediaKind = "image" | "video";

/** The editor's tools: what a surface lets people do to a picture or a video before it is added. */
export type EditTool = "crop" | "cutout" | "trim";

/** What a surface takes, as far as both clients say it: each adds what only it can (a file's type, its camera). */
export interface SurfaceRules {
  kinds: readonly MediaKind[];
  /** How many may be added now: the room left on the surface. */
  max: number;
  /** Width / height every picture is cropped to (a profile picture: 1, a banner: 3). */
  aspect?: number;
  /** The longest video, in seconds: the server's limit for the purpose. */
  maxVideoSeconds?: number;
  /** The editor's tools; `[]` adds what was chosen as it is. Default: crop and cut-out for pictures, trim for videos. */
  tools?: readonly EditTool[];
}

const DEFAULT_TOOLS: readonly EditTool[] = ["crop", "cutout", "trim"];
/** Pictures no client can draw anew: an animated GIF would lose its motion. They are added as they are. */
const LEFT_ALONE = new Set(["image/gif", "image/svg+xml"]);

/** The tools of `rules` that apply to one picture or video. */
export function toolsFor(
  { tools = DEFAULT_TOOLS }: Pick<SurfaceRules, "tools">,
  { kind, contentType }: { kind: MediaKind | "file"; contentType: string },
): EditTool[] {
  if (kind === "image" && !LEFT_ALONE.has(contentType))
    return tools.filter((tool) => tool !== "trim");
  return kind === "video" ? tools.filter((tool) => tool === "trim") : [];
}

/** How the frame of `aspect` is described: 正方形, 横長 or 縦長. */
export function aspectShape(aspect: number): "square" | "wide" | "tall" {
  if (Math.abs(aspect - 1) < 0.01) return "square";
  return aspect > 1 ? "wide" : "tall";
}

/** A surface's limits in one line: what, how many, how long, which frame. `t` of the `media` strings. */
export function limitsText(t: TFunction<"media">, i18n: I18n, rules: SurfaceRules): string {
  const video = rules.kinds.includes("video");
  const kinds = !video ? "photo" : rules.kinds.includes("image") ? "media" : "video";
  const parts = [t(`add.limits.${kinds}`), t("add.limits.count", { count: rules.max })];
  if (video && rules.maxVideoSeconds)
    parts.push(t("add.limits.length", { limit: durationLimit(i18n, rules.maxVideoSeconds) }));
  if (rules.aspect) parts.push(t(`add.limits.${aspectShape(rules.aspect)}`));
  return parts.join(" · ");
}
