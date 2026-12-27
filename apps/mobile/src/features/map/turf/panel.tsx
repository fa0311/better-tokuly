import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { UserRow } from "#/components/identity";
import { sticker, useTheme } from "#/lib/theme";
import { useFriendsById, useFriendsKnown } from "../data";
import { setTurf, useTurf } from "./store";

/** Who knows a cell of turf: the few who know it best, each leading to their profile. */
export function TurfPanel({ spot }: { spot: TurfSpot }) {
  const { t } = useTranslation("map");
  const friends = useFriendsById();
  const known = useFriendsKnown();
  // Who stops being a friend meanwhile leaves this too.
  const named = spot.friends.filter(({ id }) => !known || friends[id]);
  return (
    <View testID="turf-panel">
      {named.length === 0 && spot.mine && (
        <Text className="py-4 text-center text-sm font-bold text-ink-soft">
          {t("turf.onlyMine")}
        </Text>
      )}
      {named.map((user) => (
        <UserRow key={user.id} user={user} testID={`turf-person-${user.handle}`} />
      ))}
      {spot.more > 0 && (
        <Text className="px-4 pt-2 text-sm font-bold text-ink-soft">
          {t("turf.more", { count: spot.more })}
        </Text>
      )}
    </View>
  );
}

/** The one line of the layer: its name, that there is nothing here or nothing came, and its end. */
export function TurfLine() {
  const { t } = useTranslation(["map", "common"]);
  const { colors } = useTheme();
  const note = useTurf((state) => state.note);
  const retry = useTurf((state) => state.retry);
  return (
    <View
      testID="turf-line"
      accessibilityLabel={t("turf.title")}
      className="mx-4 h-12 w-[304px] max-w-full flex-row items-center self-start rounded-full bg-surface/95 pl-4"
      style={sticker(colors, "sm")}
    >
      {/* The state by itself, for a test to wait for. */}
      <Text
        testID={`turf-${note}`}
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        className="min-w-0 flex-1 text-xs font-black text-ink"
      >
        {note === "offline" ? t("common:state.offline") : t(`turf.note.${note}`)}
      </Text>
      {note === "failed" && retry && (
        <Pressable
          testID="turf-retry"
          accessibilityRole="button"
          onPress={retry}
          className="h-11 justify-center rounded-full px-3 active:bg-surface-2"
        >
          <Text className="text-xs font-black text-brand">{t("common:actions.retry")}</Text>
        </Pressable>
      )}
      <IconButton
        testID="turf-close"
        label={t("turf.hide")}
        icon={<X size={18} color={colors.ink} />}
        onPress={() => setTurf(false)}
      />
    </View>
  );
}
