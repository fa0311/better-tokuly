import { MAP_STATES, type MapState } from "@tokuly/core/map";
import { Footprints, History, type LucideIcon, Sparkles, Target, X } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { OfflineLine, useOnline } from "#/components/offline-note";
import { sticker, useTheme } from "#/lib/theme";
import { useHappenings } from "./happenings";

const ICONS: Record<MapState, LucideIcon> = {
  replay: History,
  meet: Target,
  footprints: Footprints,
  calm: Sparkles,
};

/**
 * The one bar for a state of the map, as the web's, in one place: what the map shows, one line about
 * it, and the ✕ that leaves it; below that, what works the state, where it has something. It is
 * there whole from the start, and one size whatever its note says.
 */
export function MapStateBar({
  state,
  phase,
  note,
  failed = false,
  action,
  onHeight,
  onLeave,
  children,
}: {
  state: MapState;
  /** Where it is, for a test and the gallery to wait for (`<state>-<phase>`). */
  phase?: string;
  note?: string | null;
  /** The note says that something did not work. */
  failed?: boolean;
  /** The one thing to do about the note. */
  action?: ReactNode;
  onHeight(height: number): void;
  onLeave(): void;
  children?: ReactNode;
}) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const online = useOnline();
  const Icon = ICONS[state];
  const name = t(MAP_STATES[state].name);
  return (
    <View
      testID={`${state}-bar`}
      accessibilityLabel={name}
      onLayout={({ nativeEvent: { layout } }) => onHeight(layout.height)}
      className="rounded-3xl bg-surface/95 py-1"
      style={sticker(colors)}
    >
      <View
        testID={phase && `${state}-${phase}`}
        className="min-h-12 flex-row items-center gap-2.5 pr-1 pl-4"
      >
        <Icon size={20} color={colors["word-brand"]} />
        <View className="min-w-0 flex-1">
          {/* Drawn by hand: the name of the place on the map itself. */}
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
            className="text-sm font-black text-ink"
          >
            {name}
          </Text>
          <View className="h-5 justify-center">
            {online ? (
              <Text
                testID={`${state}-note`}
                accessibilityLiveRegion="polite"
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
                className={`text-xs font-bold ${failed ? "text-danger" : "text-ink-soft"}`}
              >
                {note}
              </Text>
            ) : (
              <OfflineLine />
            )}
          </View>
        </View>
        {action}
        <IconButton
          testID={`${state}-close`}
          label={t(MAP_STATES[state].leave)}
          icon={<X size={20} color={colors.ink} />}
          onPress={onLeave}
        />
      </View>
      {children}
    </View>
  );
}

/** The map without what is over and without motion, until it is left. */
export function CalmBar({ onHeight }: { onHeight(height: number): void }) {
  const { t } = useTranslation("map");
  const setCalm = useHappenings((state) => state.setCalm);
  return (
    <MapStateBar
      state="calm"
      note={t("calm.note")}
      onHeight={onHeight}
      onLeave={() => setCalm(false)}
    />
  );
}
