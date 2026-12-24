import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  type OnTheMapChoice,
  onTheMapChoice,
  postedPlaceQuery,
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

/** Whether what is about to be posted carries where its author is, and the way to say so. */
export interface OnTheMap extends OnTheMapChoice {
  choose(onMap: boolean): void;
}

/**
 * The choice, for a composer (`onTheMapChoice`). While it is open, the server is told where they
 * are now: that is where it goes.
 */
export function useOnTheMap(): OnTheMap {
  const settings = useSettings();
  const enabled = settings.data?.privacy?.sharePostsOnMap === true;
  const place = useQuery({ ...postedPlaceQuery(locationClient), enabled });
  const fix = useQuery({ ...postingFixQuery(reportFreshFix), enabled });
  const [chosen, choose] = useState<boolean>();
  const setting = settings.isPending ? undefined : enabled;
  return { ...onTheMapChoice({ setting, place, looking: fix.isPending, chosen }), choose };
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
