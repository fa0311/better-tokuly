import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  postedPlaceQuery,
  postedPlaceRefusal,
  postedPlaceStartsOff,
  postingFixQuery,
} from "@tokuly/core/map";
import { MapPin } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Switch, Text, View } from "react-native";
import { reportFreshFix } from "#/features/map/fresh-fix";
import { api } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { useSettings } from "./data";

const locationClient = () => api().service(geo.LocationService);

/** Whether what is about to be posted carries where its author is. */
export interface OnTheMap {
  /** What to send as `on_map`. */
  onMap: boolean;
  /** Whether it is theirs to choose; `undefined` until it is known where the choice starts. */
  offered: boolean | undefined;
  choose(onMap: boolean): void;
  /** Why it would not be on the map now (the words' key): the choice is dimmed and says so. */
  refused: ReturnType<typeof postedPlaceRefusal>;
  /** It is off because they hide their position from everybody, and not by their choice. */
  startedOff: boolean;
}

/**
 * The choice every composer has: it starts where the setting "show on the map
 * what you post" is, but off while they hide their position from everybody:
 * then they turn it on for the thing. With the setting off there is nothing to choose.
 * What the server says would not be on the map now is not offered as if it were.
 * While it is open, the server is told where they are now: that is where it goes.
 */
export function useOnTheMap(): OnTheMap {
  const settings = useSettings();
  const enabled = settings.data?.privacy?.sharePostsOnMap === true;
  const { data: place, isPending } = useQuery({ ...postedPlaceQuery(locationClient), enabled });
  const offered = settings.isPending || (enabled && isPending) ? undefined : enabled;
  const fix = useQuery({ ...postingFixQuery(reportFreshFix), enabled });
  const refused = postedPlaceRefusal(place, fix.isPending);
  const startsOff = postedPlaceStartsOff(place);
  const [chosen, choose] = useState<boolean>();
  return {
    onMap: offered === true && (chosen ?? !startsOff) && !refused,
    offered,
    choose,
    refused,
    startedOff: chosen === undefined && startsOff,
  };
}

/**
 * "On the map", the last line above the button that posts, the same in every
 * composer. `idle`: what is posted now is recorded nowhere (it is planned for
 * later); the line keeps its place. Refused by the server for now, it is dimmed the same way and
 * says why where the hint is. `dark`: over a picture.
 */
export function OnTheMapSwitch({
  place: { onMap, offered, choose, refused, startedOff },
  idle = false,
  disabled = false,
  dark = false,
}: {
  place: OnTheMap;
  idle?: boolean;
  /** It is being posted. */
  disabled?: boolean;
  dark?: boolean;
}) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  if (offered === false) return null;
  const hint = t(
    idle ? "onTheMap.later" : (refused ?? (startedOff ? "onTheMap.hidden" : "onTheMap.hint")),
  );
  // Its room is there while that is read.
  const seen =
    offered === undefined ? "opacity-0" : idle || disabled || refused ? "opacity-50" : "";
  return (
    <View
      className={`min-h-12 flex-row items-center gap-3 rounded-2xl px-3 py-1 ${dark ? "border border-white/25 bg-black/50" : "bg-surface-2"} ${seen}`}
    >
      <MapPin size={20} color={dark ? "#ffffff" : colors.coral} />
      <View className="flex-1">
        <Text className={`text-sm font-black ${dark ? "text-white" : "text-ink"}`}>
          {t("onTheMap.label")}
        </Text>
        <Text className={`text-xs ${dark ? "text-white/80" : "text-ink-soft"}`}>{hint}</Text>
      </View>
      <Switch
        testID="on-the-map"
        accessibilityLabel={t("onTheMap.label")}
        accessibilityHint={hint}
        value={onMap && !idle}
        disabled={idle || disabled || !offered || Boolean(refused)}
        onValueChange={choose}
        trackColor={{ true: colors.brand, false: colors["surface-3"] }}
        thumbColor="#ffffff"
      />
    </View>
  );
}
