import { Marker } from "@maplibre/maplibre-react-native";
import { type geo, toMillis } from "@tokuly/api";
import { gatheringOffers } from "@tokuly/core/actions";
import { compactDuration } from "@tokuly/core/format";
import type { MapPoint } from "@tokuly/core/map";
import { placeEmoji } from "@tokuly/core/places";
import { MapPin } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace, useNameOf } from "#/components/identity";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { useMe } from "#/features/session/store";
import { sticker, useTheme } from "#/lib/theme";
import { LAYERS } from "./happenings/geometry";
import { useLocations } from "./locations-store";
import { ReactionBar } from "./nudge-row";
import { useWayThere } from "./way-there";

/** What the map can be about besides a friend: a gathering, a place, a point. */

/** What to do with everyone in a gathering at once, who they are and for how long; each leads to their card. */
export function GatheringPanel({
  gathering,
  now,
  onFriend,
}: {
  /** `undefined` once it is over. */
  gathering: geo.Gathering | undefined;
  now: number;
  onFriend(userId: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const myId = useMe()?.user?.id;
  if (!gathering) return <Text className="text-sm text-ink-soft">{t("gathering.overBody")}</Text>;
  return (
    <View testID="gathering-panel" className="gap-2 pt-1">
      <GatheringActions gathering={gathering} />
      <View>
        {gathering.members.map(({ user, arrivedAt }) => {
          if (!user) return null;
          const me = user.id === myId;
          return (
            <Pressable
              key={user.id}
              testID={`gathering-member-${user.id}`}
              accessibilityRole="button"
              disabled={me}
              onPress={() => onFriend(user.id)}
              className="min-h-14 flex-row items-center gap-3 rounded-control px-2 active:bg-surface-2"
            >
              <UserFace link={false} user={user} size="md" outlined />
              <Text numberOfLines={1} className="min-w-0 flex-1 font-bold text-ink">
                {me ? t("you") : nameOf({ user })}
              </Text>
              <Text className="text-xs font-bold text-ink-soft">
                {t("gathering.here", {
                  duration: compactDuration(i18n.language, now - toMillis(arrivedAt)),
                })}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** The gathering's actions of `@tokuly/core/actions`, and the bar to throw things at all of them. */
function GatheringActions({ gathering }: { gathering: geo.Gathering }) {
  const { t } = useTranslation("map");
  const myId = useMe()?.user?.id;
  const own = useLocations((state) => state.own);
  const { center, members, placeName } = gathering;
  const wayThere = useWayThere(
    center && { lat: center.lat, lng: center.lng, name: placeName || t("spot.title") },
  );
  const others = members.flatMap(({ user }) => (user && user.id !== myId ? [user.id] : []));
  return (
    <>
      <ActionTiles
        offers={gatheringOffers(gathering, myId, own, "app")}
        about={t("gathering.count", { count: members.length })}
        runs={{ wayThere: wayThere.open }}
      />
      {wayThere.sheet}
      {others.length > 0 && (
        <View className="gap-1.5">
          <Text className="text-xs font-black text-ink-soft">{t("gathering.reactAll")}</Text>
          <ReactionBar userIds={others} />
        </View>
      )}
    </>
  );
}

/** Where the place or the point is whose sheet is open. */
export function LinkedPoint({ at, place }: { at: MapPoint | undefined; place?: geo.Place }) {
  const { colors } = useTheme();
  if (!at) return null;
  return (
    <Marker
      id="linked-point"
      lngLat={[at.lng, at.lat]}
      anchor="bottom"
      style={{ zIndex: LAYERS.pin }}
    >
      <View
        testID="linked-point"
        className="size-11 items-center justify-center rounded-full bg-surface"
        style={sticker(colors, "sm")}
      >
        {place ? (
          <Text className="text-xl">{placeEmoji(place)}</Text>
        ) : (
          <MapPin size={20} color={colors.ink} />
        )}
      </View>
    </Marker>
  );
}
