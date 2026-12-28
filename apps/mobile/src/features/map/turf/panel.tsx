import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserRow } from "#/components/identity";
import { useFriendsById, useFriendsKnown } from "../data";
import { MapStateBar } from "../state-bar";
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

/** The bar of the layer: that there is nothing here, or that nothing came. */
export function TurfBar({ onHeight }: { onHeight(height: number): void }) {
  const { t } = useTranslation(["map", "common"]);
  const note = useTurf((state) => state.note);
  const retry = useTurf((state) => state.retry);
  return (
    <MapStateBar
      state="turf"
      phase={note}
      // Without a connection the bar says so in the place of its note.
      note={note === "offline" ? undefined : t(`turf.note.${note}`)}
      failed={note === "failed"}
      action={
        note === "failed" &&
        retry && (
          <Pressable
            testID="turf-retry"
            accessibilityRole="button"
            onPress={retry}
            className="h-11 justify-center rounded-full px-3 active:bg-surface-2"
          >
            <Text className="text-xs font-black text-brand">{t("common:actions.retry")}</Text>
          </Pressable>
        )
      }
      onHeight={onHeight}
      onLeave={() => setTurf(false)}
    />
  );
}
