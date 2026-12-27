import type { ReactElement, RefObject } from "react";
import { type MenuSetting, menuSetting, SettingsMenu } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";
import type { MediaState } from "./engine";
import type { PlayerSubtitles } from "./player";
import { RATES } from "./shortcuts";

/** The value of "no subtitles" among the tracks' ids. */
const OFF = "";

/** The choice of the quality, automatic (`level` -1) or one of `levels`, for the gear menu of a player. */
export function useQualitySetting({
  levels,
  level,
  playingLevel,
  notReady = false,
  onLevel,
}: Pick<MediaState, "levels" | "level" | "playingLevel"> & {
  /** The other qualities are still to come: the entry says so, and offers nothing yet. */
  notReady?: boolean;
  onLevel(index: number): void;
}): MenuSetting {
  const { t } = useTranslation("video");
  const quality = (height: number) => `${height}p`;
  const playing = levels.find(({ index }) => index === playingLevel);
  return menuSetting({
    key: "quality",
    label: t("player.quality"),
    value: level,
    now: notReady
      ? t("player.notReady")
      : level === -1 && playing
        ? t("player.autoAt", { quality: quality(playing.height) })
        : undefined,
    disabled: notReady,
    choices: [
      { value: -1, label: t("player.auto") },
      ...[...levels]
        .sort((a, b) => b.height - a.height)
        .map(({ index, height }) => ({ value: index, label: quality(height) })),
    ],
    onChange: onLevel,
  });
}

/** The gear menu: speed, quality and subtitles. */
export function PlayerSettings({
  state,
  subtitles,
  trackId,
  rateLocked,
  onRate,
  onLevel,
  onTrack,
  ...menu
}: {
  state: MediaState;
  subtitles: PlayerSubtitles[];
  trackId: string | null;
  /** Speed is set by someone else (a watch party's host). */
  rateLocked: boolean;
  onRate(rate: number): void;
  onLevel(level: number): void;
  onTrack(trackId: string | null): void;
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The gear button that opens it. */
  trigger: ReactElement<Record<string, unknown>>;
  /** The player while it is in fullscreen, where only what is inside it is seen. */
  container?: RefObject<HTMLElement | null>;
}) {
  const { t } = useTranslation("video");
  const quality = useQualitySetting({ ...state, onLevel });
  const settings: MenuSetting[] = [
    menuSetting({
      key: "speed",
      label: t("player.speed"),
      value: state.rate,
      now: state.rate === 1 ? undefined : `${state.rate}×`,
      choices: RATES.map((rate) => ({
        value: rate as number,
        label: rate === 1 ? t("player.normalSpeed") : `${rate}×`,
      })),
      disabled: rateLocked,
      onChange: onRate,
    }),
  ];
  if (state.levels.length > 0) settings.push(quality);
  if (subtitles.length > 0)
    settings.push(
      menuSetting({
        key: "captions",
        label: t("player.captions"),
        value: trackId ?? OFF,
        choices: [
          { value: OFF, label: t("player.off") },
          ...subtitles.map((track) => ({
            value: track.id,
            label: track.label || track.language,
            lang: track.language,
          })),
        ],
        onChange: (id) => onTrack(id === OFF ? null : id),
      }),
    );
  return (
    <SettingsMenu
      {...menu}
      title={t("player.settings")}
      settings={settings}
      data-testid="player-settings"
    />
  );
}
