import { Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import type { MapPoint } from "@tokuly/core/map";
import {
  inPlace,
  MEET_LEAST,
  MEET_MOST,
  type Middle,
  meetNote,
  meetPlanPath,
  middleOf,
  pickable,
  placesAround,
  proposals,
  stillThere,
} from "@tokuly/core/meet";
import { router } from "expo-router";
import { ChevronRight, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { UserFace } from "#/components/identity";
import { OfflineLine, useOnline } from "#/components/offline-note";
import { LoadFailed, Skeleton } from "#/components/page";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { sticker, useTheme } from "#/lib/theme";
import { placeClient, useFriendName, useFriendsById, useFriendsKnown } from "./data";
import { PickedMark } from "./friend-pin";
import { LAYERS } from "./happenings";
import { WayLine } from "./happenings/way-line";
import { useLocations } from "./locations-store";
import { endMeet, pickToMeet, useMeet } from "./meet-store";

/**
 * Who meets halfway, in the place of the friends' row, as the web's: everybody with a pin, to be
 * picked here or on the map, and what looks for places once two are. It has one size, whoever is
 * picked.
 */
export function MeetBar({
  onHeight,
  onFind,
}: {
  onHeight(height: number): void;
  onFind(middle: Middle): void;
}) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const friendName = useFriendName();
  const online = useOnline();
  const friends = useFriendsById();
  const friendsKnown = useFriendsKnown();
  const pins = useLocations((state) => state.friends);
  const pinsKnown = useLocations((state) => state.applied > 0);
  const own = useLocations((state) => state.own);
  const picked = stillThere(useMeet((state) => state.picked) ?? [], pins);

  // Whoever was picked before the bar came is first in it; after that nobody changes places.
  const [shownBefore, setShown] = useState(picked);
  const shown = inPlace(shownBefore, pickable(pins, friends, own));
  if (shown.join() !== shownBefore.join()) setShown(shown);

  const note = meetNote(shown, picked, friendsKnown && pinsKnown);
  const full = picked.length >= MEET_MOST;
  const find = () => {
    const middle = middleOf(pins, picked, own);
    if (middle) onFind(middle);
  };
  return (
    <View
      testID="meet-bar"
      accessibilityLabel={t("meet.open")}
      onLayout={({ nativeEvent: { layout } }) => onHeight(layout.height)}
      className="rounded-3xl bg-surface/95 pt-1.5 pb-2"
      style={sticker(colors)}
    >
      {/* The state by itself, for a test and the gallery to wait for. */}
      <View testID={`meet-${note ?? "loading"}`} className="flex-row items-center gap-1 pr-1 pl-4">
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          className="min-w-0 flex-1 text-sm font-black text-ink"
        >
          {t("meet.title")}
        </Text>
        <Button
          testID="meet-find"
          size="sm"
          variant="lime"
          disabled={picked.length < MEET_LEAST}
          onPress={find}
        >
          {t("meet.find")}
        </Button>
        <IconButton
          testID="meet-close"
          label={t("meet.close")}
          icon={<X size={20} color={colors.ink} />}
          onPress={endMeet}
        />
      </View>
      <ScrollView
        horizontal
        testID="meet-faces"
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 px-4 pt-1.5"
        style={{ height: 76, flexGrow: 0 }}
      >
        {shown.map((id) => {
          const friend = friends[id];
          const chosen = picked.includes(id);
          const name = friendName(friend);
          return (
            <Pressable
              key={id}
              testID={`meet-face-${friend?.user?.handle ?? id}`}
              accessibilityRole="checkbox"
              accessibilityLabel={name}
              accessibilityState={{ checked: chosen, disabled: full && !chosen }}
              onPress={() => pickToMeet([id])}
              className="w-14 items-center gap-1 active:opacity-70"
              style={{ opacity: full && !chosen ? 0.4 : 1 }}
            >
              <View>
                <UserFace link={false} user={friend?.user} size="md" outlined />
                {chosen && <PickedMark />}
              </View>
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
                className="w-full text-center text-[10px] font-black text-ink"
              >
                {name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View className="h-5 justify-center px-4">
        {online ? (
          <Text
            testID="meet-note"
            accessibilityLiveRegion="polite"
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
            className="text-xs font-bold text-ink-soft"
          >
            {note && t(`meet.note.${note}`, { count: picked.length + (own ? 1 : 0) })}
          </Text>
        ) : (
          <OfflineLine />
        )}
      </View>
    </View>
  );
}

const usePlaces = (middle: Middle) => {
  const myId = useMe()?.user?.id;
  const read = useQuery(placesAround(placeClient, middle));
  return { read, places: proposals(read.data?.results ?? [], middle, myId) };
};

/**
 * The places around the fair middle, nearest first, each the start of a plan with the friends who
 * were picked.
 */
export function MeetPanel({ middle, onGone }: { middle: Middle; onGone(): void }) {
  const { t } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const friends = useFriendsById();
  const known = useFriendsKnown();
  const pins = useLocations((state) => state.friends);
  const { read, places } = usePlaces(middle);

  // Picking ended (an SOS, the plan was made), or somebody's place may not be seen any more:
  // nothing reckoned from it stays on the map.
  const over = !useMeet((state) => state.picked);
  const gone = over || (known && middle.userIds.some((id) => !friends[id] || !pins[id]?.position));
  useEffect(() => {
    if (gone) onGone();
  }, [gone]);

  if (read.isPending)
    return (
      <View className="gap-2 pt-1">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </View>
    );
  return (
    <View testID="meet-panel">
      {read.isLoadingError ? (
        <LoadFailed
          compact
          testID="meet-failed"
          error={read.error}
          retry={() => void read.refetch()}
          namespace="places"
        />
      ) : (
        places.length === 0 && (
          <Text
            testID="meet-empty"
            className="rounded-2xl bg-surface-2 px-4 py-4 text-sm font-bold text-ink-soft"
          >
            {t("meet.empty")}
          </Text>
        )
      )}
      {places.map((place, index) => (
        <Choice
          key={place.placeId}
          testID={`meet-place-${index}`}
          emoji={place.emoji}
          title={place.name}
          line={[
            t("meet.fromMiddle", { distance: formatDistance(place.fromMiddle) }),
            place.address,
          ]
            .filter(Boolean)
            .join(" · ")}
          onPress={() => router.push(meetPlanPath(middle.userIds, place) as never)}
        />
      ))}
      <Choice
        testID="meet-without-place"
        emoji="🗓️"
        title={t("meet.withoutPlace")}
        line={t("meet.withoutPlaceHint")}
        onPress={() => router.push(meetPlanPath(middle.userIds) as never)}
      />
    </View>
  );
}

function Choice({
  emoji,
  title,
  line,
  testID,
  onPress,
}: {
  emoji: string;
  title: string;
  line: string;
  testID: string;
  onPress(): void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 rounded-control px-2 py-2 active:bg-surface-2"
    >
      <Text className="text-xl">{emoji}</Text>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-bold text-ink">
          {title}
        </Text>
        <Text numberOfLines={1} className="text-xs text-ink-soft">
          {line}
        </Text>
      </View>
      <ChevronRight size={18} color={colors["ink-soft"]} />
    </Pressable>
  );
}

/** On the map while the places are read: everybody's way to the middle, and the places. */
export function MeetLayer({ middle }: { middle: Middle }) {
  const { places } = usePlaces(middle);
  return (
    <>
      {middle.points.map((point, index) => (
        <WayLine key={index} id={`meet-way-${index}`} points={[point, middle.at]} dashed />
      ))}
      <Spot id="meet-middle" at={middle.at} emoji="🎯" />
      {places.map(({ placeId, location, emoji }) => (
        <Spot key={placeId} id={`meet-spot-${placeId}`} at={location} emoji={emoji} />
      ))}
    </>
  );
}

/** Not a control: what is tapped is the line in the sheet. */
function Spot({ id, at, emoji }: { id: string; at: MapPoint; emoji: string }) {
  const { colors } = useTheme();
  return (
    <Marker id={id} lngLat={[at.lng, at.lat]} style={{ zIndex: LAYERS.own }}>
      <View
        pointerEvents="none"
        className="size-11 items-center justify-center rounded-full bg-surface"
        style={sticker(colors, "sm")}
      >
        <Text className="text-xl">{emoji}</Text>
      </View>
    </Marker>
  );
}
