import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { postedPlaceQuery, postedPlaceRefusal } from "@tokuly/core/map";
import { MapPin } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Switch, Text, View } from "react-native";
import { api } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { useSettings } from "./data";

const locationClient = () => api().service(geo.LocationService);

/** Whether what is about to be posted carries where its author is. */
export interface OnTheMap {
  /** What to send as `on_map`. */
  onMap: boolean;
  /** Whether it is theirs to choose; `undefined` until the settings are read. */
  offered: boolean | undefined;
  choose(onMap: boolean): void;
  /** Why it would not be on the map now (the words' key): the choice is dimmed and says so. */
  refused: ReturnType<typeof postedPlaceRefusal>;
}

/**
 * The choice every composer has: it starts where the setting "show on the map
 * what you post" is. With that off there is nothing to choose, and it is off
 * for whoever the server lets nobody see (under 18, without a birthdate).
 * What the server says would not be on the map now is not offered as if it were.
 */
export function useOnTheMap(): OnTheMap {
  const settings = useSettings();
  const offered = settings.isPending ? undefined : settings.data?.privacy?.sharePostsOnMap === true;
  const { data: place } = useQuery({
    ...postedPlaceQuery(locationClient),
    enabled: offered === true,
  });
  const refused = postedPlaceRefusal(place);
  const [wanted, setWanted] = useState(true);
  return { onMap: offered === true && wanted && !refused, offered, choose: setWanted, refused };
}

/**
 * "On the map", the last line above the button that posts, the same in every
 * composer. `idle`: what is posted now is recorded nowhere (it is planned for
 * later); the line keeps its place. Refused by the server for now, it is dimmed the same way and
 * says why where the hint is. `dark`: over a picture.
 */
export function OnTheMapSwitch({
  place: { onMap, offered, choose, refused },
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
  const hint = t(idle ? "onTheMap.later" : (refused ?? "onTheMap.hint"));
  // Its room is there while the settings are read.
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
