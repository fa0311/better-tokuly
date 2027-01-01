import { Marker } from "@maplibre/maplibre-react-native";
import { type geo, toMillis } from "@tokuly/api";
import { gatheringOffers } from "@tokuly/core/actions";
import { compactDuration } from "@tokuly/core/format";
import { type FlagSubject, planThing } from "@tokuly/core/happenings";
import type { MapPoint } from "@tokuly/core/map";
import { placeEmoji } from "@tokuly/core/places";
import type { FirstRead } from "@tokuly/core/query";
import { MapPin } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { UserRow } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { useMe } from "#/features/session/store";
import { sticker, useTheme } from "#/lib/theme";
import { LAYERS } from "./happenings/geometry";
import { useShown } from "./happenings/store";
import { useLocations } from "./locations-store";
import { ReactionBar } from "./nudge-row";
import { useWayThere } from "./way-there";

/** What the map can be about besides a friend: a gathering, a place, a point. */

/** What to do with everyone in a gathering at once, who they are and for how long; each leads to their card. */
export function GatheringPanel({
  gathering,
  read,
  now,
  onFriend,
}: {
  /** `undefined` once it is over. */
  gathering: geo.Gathering | undefined;
  /** The gatherings it is one of. */
  read: FirstRead;
  now: number;
  onFriend(userId: string): void;
}) {
  const { t, i18n } = useTranslation("map");
  const myId = useMe()?.user?.id;
  if (!gathering && notRead(read)) return <NotRead compact query={read} namespace="map" />;
  if (!gathering) return <Text className="text-sm text-ink-soft">{t("gathering.overBody")}</Text>;
  return (
    <View testID="gathering-panel" className="gap-2 pt-1">
      <GatheringActions gathering={gathering} />
      <View>
        {gathering.members.map(({ user, arrivedAt }) => {
          if (!user) return null;
          const me = user.id === myId;
          return (
            <UserRow
              key={user.id}
              testID={`gathering-member-${user.id}`}
              user={user}
              outlined
              you={me}
              link={false}
              onPress={me ? undefined : () => onFriend(user.id)}
            >
              <Text className="text-xs font-bold text-ink-soft">
                {t("gathering.here", {
                  duration: compactDuration(i18n.language, now - toMillis(arrivedAt)),
                })}
              </Text>
            </UserRow>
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
          <Heading level={4}>{t("gathering.reactAll")}</Heading>
          <ReactionBar userIds={others} />
        </View>
      )}
    </>
  );
}

/** Where a plan is that a link led to, and what stands for it. */
export interface FlagSpot {
  point: MapPoint;
  emoji: string;
}

/** Where the plan is whose sheet is open, as the web's; the layer draws those of the next days itself. */
export function FlagPoint({ flag, spot }: { flag: FlagSubject; spot: FlagSpot | undefined }) {
  const drawn = useShown().some(({ id }) => id === planThing(flag.id));
  return spot && !drawn ? <LinkedPoint at={spot.point} emoji={spot.emoji} /> : null;
}

/** Where the place, the point or the plan is whose sheet is open. */
export function LinkedPoint({
  at,
  place,
  emoji = place && placeEmoji(place),
}: {
  at: MapPoint | undefined;
  place?: geo.Place;
  emoji?: string;
}) {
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
        {emoji ? <Text className="text-xl">{emoji}</Text> : <MapPin size={20} color={colors.ink} />}
      </View>
    </Marker>
  );
}
