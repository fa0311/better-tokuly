import { create, fromJsonString, toJsonString } from "@bufbuild/protobuf";
import { live } from "@tokuly/api";

/**
 * The OBS widgets of a channel (`OverlayService`): which kinds there are and
 * what a widget starts from. Each app draws its own configurator.
 */

const { OverlayKind, GoalKind } = live;

/** The kinds of widget in the order they are offered; `key` names their strings (`live:overlays.kinds.<key>`). */
export const OVERLAY_KINDS = [
  { kind: OverlayKind.CHAT_BOX, key: "chatBox" },
  { kind: OverlayKind.ALERT_BOX, key: "alertBox" },
  { kind: OverlayKind.GOAL, key: "goal" },
  { kind: OverlayKind.POLL, key: "poll" },
] as const;

export type OverlayKindKey = (typeof OVERLAY_KINDS)[number]["key"];

/** The strings key of a kind (an unknown kind reads as a chat box). */
export function overlayKindKey(kind: live.OverlayKind): OverlayKindKey {
  return (OVERLAY_KINDS.find((entry) => entry.kind === kind) ?? OVERLAY_KINDS[0]).key;
}

/** Widgets one channel may have (the server's `MAX_OVERLAYS`). */
export const OVERLAY_LIMIT = 20;

/** The settings a widget is edited from: its own, or the defaults of its kind when it has none stored. */
export function overlaySettings(overlay: live.Overlay): live.OverlaySettings {
  if (overlay.settings?.widget.case) return overlay.settings;
  const widget =
    overlay.kind === OverlayKind.ALERT_BOX
      ? ({ case: "alertBox", value: create(live.AlertBoxSettingsSchema, {}) } as const)
      : overlay.kind === OverlayKind.GOAL
        ? ({
            case: "goal",
            value: create(live.GoalSettingsSchema, { kind: GoalKind.COINS, target: 1000n }),
          } as const)
        : overlay.kind === OverlayKind.POLL
          ? ({ case: "poll", value: create(live.PollWidgetSettingsSchema, {}) } as const)
          : ({ case: "chatBox", value: create(live.ChatBoxSettingsSchema, {}) } as const);
  return create(live.OverlaySettingsSchema, { widget });
}

/** A number typed into a settings field, kept within `min`..`max` (0 when it is no number). */
export function boundedNumber(text: string, min: number, max: number): number {
  const value = Number.parseInt(text, 10);
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : 0;
}

/** What the server refuses in custom CSS (`validate_css`): anything that loads, and escapes that could spell it. */
const REFUSED_IN_CSS = [
  "@import",
  "url(",
  "image-set(",
  "@font-face",
  "src:",
  "expression(",
  "\\",
  "</style",
];

/**
 * The CSS a preview draws: the style's, then the streamer's own. While theirs holds something the
 * server would refuse to save it is left out whole, so that a preview never shows, or loads, what
 * the widget cannot.
 */
export function overlayCss(presetCss: string, customCss: string): string {
  const compact = customCss.toLowerCase().replace(/\s+/g, "");
  return REFUSED_IN_CSS.some((refused) => compact.includes(refused))
    ? presetCss
    : `${presetCss}\n${customCss}`;
}

/**
 * A widget as it would look if it were saved, for `/overlay/preview`: the page that draws a widget
 * with made-up content. The app shows that page in a web view and hands it what the form holds by
 * putting `encodeOverlayDraft` on the page's window and firing the event of the same name.
 */
export interface OverlayDraft {
  /** The CSS of the chosen style. */
  presetCss: string;
  /** The streamer's own, as typed: `overlayCss` decides what of it is drawn. */
  customCss: string;
  settings: live.OverlaySettings;
}

/** The property of `window` that holds the draft, and the event that says it changed. */
export const OVERLAY_DRAFT = "tokulyOverlayDraft";

export const encodeOverlayDraft = ({ presetCss, customCss, settings }: OverlayDraft): string =>
  JSON.stringify({
    presetCss,
    customCss,
    settings: toJsonString(live.OverlaySettingsSchema, settings),
  });

/** The draft in what the page was given; `null` when there is none, or none that can be read. */
export function decodeOverlayDraft(encoded: unknown): OverlayDraft | null {
  if (typeof encoded !== "string") return null;
  try {
    const { presetCss, customCss, settings } = JSON.parse(encoded) as {
      presetCss: unknown;
      customCss: unknown;
      settings: string;
    };
    return {
      presetCss: typeof presetCss === "string" ? presetCss : "",
      customCss: typeof customCss === "string" ? customCss : "",
      settings: fromJsonString(live.OverlaySettingsSchema, settings, { ignoreUnknownFields: true }),
    };
  } catch {
    return null;
  }
}
