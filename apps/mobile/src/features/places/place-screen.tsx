import { Camera, Map as MapLibre, Marker } from "@maplibre/maplibre-react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, geo, toDate, toMillis } from "@tokuly/api";
import { offers } from "@tokuly/core/actions";
import { compactAge, compactDuration, zonedDate } from "@tokuly/core/format";
import { historyKeys } from "@tokuly/core/history";
import { wherePath } from "@tokuly/core/map";
import {
  friendsAt,
  type LatLng,
  labelMeta,
  mayNamePlace,
  placeKeys,
  toLatLng,
  visibilityKey,
} from "@tokuly/core/places";
import { type Href, router, Stack, useNavigation } from "expo-router";
import {
  Bookmark,
  BookmarkCheck,
  MapPinCheck,
  MapPinned,
  Navigation,
  Pencil,
  Trash2,
} from "lucide-react-native";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { confirm } from "#/components/confirm";
import { UserName } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Row, Section, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { CommentThread } from "#/features/comments";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import {
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { useEngagement } from "#/features/engagement/data";
import { useAccountTimeZone } from "#/features/history/data";
import { Faces, GazetteerCredit } from "#/features/history/parts";
import { useFriendsById } from "#/features/map/data";
import { useLocations } from "#/features/map/locations-store";
import { hrefOf } from "#/features/navigation/destinations";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { errorMessage, notThere } from "#/lib/errors";
import { useMapStyle } from "#/lib/map-style";
import { openInMaps } from "#/lib/maps";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, NS, placeClient, usePlace, usePlaceVisits, useSavePlace } from "./data";
import { PlaceBubble } from "./parts";

const KNOWN_BADGES = ["GOOD_FOR_GROUPS", "BEST_FRIENDS_HANG_HERE", "LOYAL_REGULARS"];

/** `/places/<id>`: everything about one place, as far as the server lets the viewer know it. */
export function PlaceScreen({ placeId }: { placeId: string }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const me = useMe();
  const zone = useAccountTimeZone();
  const query = usePlace(placeId);
  const place = query.data?.place;
  const center = toLatLng(place?.center);
  const mine = Boolean(place && place.ownerId === me?.user?.id);
  const visits = usePlaceVisits(placeId, Boolean(place));

  const setSaved = useSavePlace(placeId);
  // A deletion is sent once: the row and its question can be tapped again while it is on its way.
  const deleting = useRef(false);
  const remove = useMutation({
    mutationFn: () => asAccount(() => placeClient().deletePlace({ placeId })),
    onSuccess: (answer) => {
      if (!answer) return;
      // Reset, not marked stale: the place is in no list, search or visit
      // shown from memory, not even for the moment a re-read takes.
      void queryClient.resetQueries({ queryKey: placeKeys.all });
      void queryClient.resetQueries({ queryKey: historyKeys.all });
    },
    onError: (error) => {
      deleting.current = false;
      toast.error(errorMessage(error, { namespace: NS }));
    },
  });
  const sendDelete = () => {
    if (deleting.current) return;
    deleting.current = true;
    // Closing is this screen's own: under another screen the answer moves nothing.
    remove.mutate(undefined, {
      onSuccess: (answer) => answer && navigation.isFocused() && router.back(),
    });
  };
  const confirmDelete = () => {
    if (deleting.current) return;
    void confirm({
      title: t("place.deleteTitle", { name: place?.name ?? "" }),
      description: t("place.deleteBody"),
      confirmLabel: t("place.delete"),
      danger: true,
      onConfirm: sendDelete,
    });
  };

  if (query.isPending) return <Spinner />;
  // Not read (offline, the server down) is not "gone".
  if (!place && query.isLoadingError && !notThere(query.error)) {
    return (
      <Page testID="place">
        <LoadFailed error={query.error} namespace={NS} retry={() => void query.refetch()} />
      </Page>
    );
  }
  if (!place || !center) {
    return (
      <Page testID="place">
        <EmptyState emoji="🧭" title={t("place.notFound")} body={t("place.notFoundBody")} />
      </Page>
    );
  }
  const meta = labelMeta(place.label);
  const lastVisit = toMillis(place.myLastVisitAt);
  const badges = (query.data?.badges ?? []).filter((badge) => KNOWN_BADGES.includes(badge));
  const chips = [
    place.label !== geo.PlaceLabel.CUSTOM && place.label !== geo.PlaceLabel.UNSPECIFIED
      ? t(`labels.${meta.key}`)
      : "",
    mine ? t(`visibility.${visibilityKey(place.visibility)}`) : "",
    place.category ? t(`categories.${place.category}`, { defaultValue: place.category }) : "",
    place.autoDetected ? t("place.autoDetected") : "",
  ].filter(Boolean);
  const shared = visibilityKey(place.visibility) !== "private";
  const regulars = query.data?.regulars ?? [];
  const friendsVisited = query.data?.friendsVisited ?? [];
  // The page has buttons of its own for the rest.
  const { front, more } = offers(
    "place",
    { id: place.id },
    { named: mayNamePlace(place, me?.user?.id) },
    { surface: "page", client: "app" },
  );
  const plan = [...front, ...more].find(({ id }) => id === "plan");
  const PlanIcon = ACTION_ICONS.CalendarPlus;

  return (
    <Page testID="place">
      <Stack.Screen options={{ title: place.name }} />
      <PlaceMap place={place} center={center} />
      <Card className="gap-4 p-5">
        <View className="flex-row items-start gap-4">
          <PlaceBubble place={place} size="lg" />
          <View className="min-w-0 flex-1 gap-2">
            <Text className="text-2xl font-black text-ink">{place.name}</Text>
            <View className="flex-row flex-wrap gap-1.5">
              {chips.map((chip) => (
                <Text
                  key={chip}
                  className="overflow-hidden rounded-full bg-surface-2 px-2.5 py-1 text-xs font-bold text-ink-soft"
                >
                  {chip}
                </Text>
              ))}
            </View>
          </View>
        </View>
        {place.address !== "" && (
          <View>
            <Text testID="place-address" className="font-bold text-ink">
              📍 {place.address}
            </Text>
            <GazetteerCredit />
          </View>
        )}
        <View className="flex-row flex-wrap gap-2">
          <Button
            testID="place-check-in"
            variant="lime"
            icon={<MapPinCheck size={16} color={INK_ON_BRIGHT} />}
            onPress={() => router.push(`/places/${placeId}/check-in`)}
          >
            {t("actions.checkIn")}
          </Button>
          {!mine && (
            <Button
              testID="place-save"
              variant="secondary"
              loading={setSaved.isPending}
              icon={
                place.saved ? (
                  <BookmarkCheck size={16} color={colors.ink} />
                ) : (
                  <Bookmark size={16} color={colors.ink} />
                )
              }
              onPress={() => setSaved.mutate(!place.saved)}
            >
              {place.saved ? t("place.saved") : t("place.save")}
            </Button>
          )}
          <Button
            testID="place-directions"
            variant="secondary"
            icon={<Navigation size={16} color={colors.ink} />}
            onPress={() => openInMaps({ name: place.name, location: center })}
          >
            {t("place.directions")}
          </Button>
          {plan?.path && (
            <Button
              testID="place-plan"
              variant="secondary"
              icon={<PlanIcon size={16} color={colors.ink} />}
              onPress={() => router.push(hrefOf(plan.path ?? "") as Href)}
            >
              {t(plan.label)}
            </Button>
          )}
        </View>
        {badges.length > 0 && (
          <View className="flex-row flex-wrap gap-2">
            {badges.map((badge) => (
              <Text
                key={badge}
                className="overflow-hidden rounded-full bg-sun px-3 py-1 text-xs font-black"
                style={{ color: INK_ON_BRIGHT }}
              >
                {t(`badges.${badge}`)}
              </Text>
            ))}
          </View>
        )}
      </Card>

      <FriendsHere place={place} />

      <Card testID="place-my-visits" className="gap-2 p-5">
        <Text className="font-black text-ink">{t("place.myVisits")}</Text>
        {place.myVisitCount === 0 ? (
          <Text className="text-sm text-ink-soft">{t("place.noVisits")}</Text>
        ) : (
          <>
            <Text className="text-sm font-bold text-ink-soft">
              {t("place.visitCount", { count: place.myVisitCount })}
              {lastVisit > 0 && ` · ${t("row.lastVisit", { age: compactAge(i18n, lastVisit) })}`}
            </Text>
            {(visits.data?.pages[0]?.visits ?? []).slice(0, 5).map((visit) => {
              const arrived = toDate(visit.arrivedAt);
              if (!arrived) return null;
              return (
                <Pressable
                  key={visit.id}
                  accessibilityRole="button"
                  onPress={() => router.push(`/history/${zonedDate(arrived.getTime(), zone)}`)}
                  className="flex-row items-center gap-3 rounded-2xl px-2 py-2 active:bg-surface-2"
                >
                  <Text>{visit.checkIn ? "✅" : "👣"}</Text>
                  <Text numberOfLines={1} className="flex-1 font-bold text-ink">
                    {arrived.toLocaleString(i18n.language, {
                      timeZone: zone,
                      month: "short",
                      day: "numeric",
                      weekday: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  <Text className="text-sm text-ink-soft">
                    {visit.departedAt
                      ? compactDuration(i18n.language, Number(visit.durationSeconds) * 1000)
                      : visit.checkIn && Number(visit.durationSeconds) === 0
                        ? t("place.checkedIn")
                        : t("place.now")}
                  </Text>
                </Pressable>
              );
            })}
          </>
        )}
      </Card>

      {(regulars.length > 0 || friendsVisited.length > 0) && (
        <Card testID="place-regulars" className="gap-2 p-5">
          <Text className="font-black text-ink">{t("place.regulars")}</Text>
          <Text className="text-sm font-bold text-ink-soft">
            {t("place.totalVisits", { count: query.data?.totalVisitCount ?? 0 })}
          </Text>
          {regulars.map((regular) =>
            regular.user ? (
              <View key={regular.user.id} className="flex-row items-center gap-3 py-1">
                <Text className="w-6 text-center font-black text-ink">{regular.rank}</Text>
                <Faces users={[regular.user]} />
                <View className="min-w-0 flex-1">
                  <UserName user={regular.user} className="font-bold text-ink" />
                </View>
                <Text className="text-sm text-ink-soft">
                  {t("row.visits", { count: regular.visitCount })}
                </Text>
              </View>
            ) : null,
          )}
          {friendsVisited.length > 0 && (
            <View className="flex-row items-center gap-2">
              <Faces users={friendsVisited.slice(0, 6)} size="xs" />
              <Text className="text-sm font-bold text-ink-soft">
                {t("place.friendsVisited", { count: friendsVisited.length })}
              </Text>
            </View>
          )}
        </Card>
      )}

      <Section>
        {mine && (
          <Row
            testID="place-edit"
            icon={<Pencil size={18} color={colors.ink} />}
            label={t("place.edit")}
            onPress={() => router.push(`/places/${placeId}/edit`)}
          />
        )}
        {mine && (
          <Row
            testID="place-delete"
            icon={<Trash2 size={18} color={colors.danger} />}
            label={t("place.delete")}
            danger
            onPress={confirmDelete}
          />
        )}
      </Section>
      {shared && <PlaceEngagement placeId={placeId} name={place.name} mine={mine} />}
    </Page>
  );
}

/**
 * Reactions, saving to collections, sharing, reporting and the comments of a
 * place others can see, as the web's `PlaceEngagement`; nothing when the
 * engagement service does not show the place to the viewer.
 */
function PlaceEngagement({
  placeId,
  name,
  mine,
}: {
  placeId: string;
  name: string;
  mine: boolean;
}) {
  const subject = { type: common.SubjectType.PLACE, id: placeId };
  const { data } = useEngagement(subject);
  if (!data) return null;
  return (
    <View testID="place-engagement" className="gap-4">
      <ContentActions>
        <LikeAction subject={subject} testID="place-like" />
        <ShareAction subject={subject} title={name} testID="place-share" />
        <SaveAction subject={subject} testID="place-bookmark" />
        <MoreAction subject={subject} label={name} report={!mine} testID="place-more" />
      </ContentActions>
      <CommentThread subject={subject} />
    </View>
  );
}

/**
 * Friends whose live pin is inside the place right now, as the web's: from the pins the map
 * shows, so it says nothing the viewer could not already see.
 */
function FriendsHere({ place }: { place: geo.Place }) {
  const { t } = useTranslation(NS);
  const friends = useFriendsById();
  const pins = useLocations((state) => state.friends);
  const now = useNow();
  const users = friendsAt(place, Object.values(pins), now).flatMap((id) => friends[id]?.user ?? []);
  if (users.length === 0) return null;
  return (
    <Card testID="place-friends-here" tone="lime" className="gap-3 p-5">
      <Text className="font-black" style={{ color: INK_ON_BRIGHT }}>
        {t("place.friendsHereCount", { count: users.length })}
      </Text>
      <Faces users={users} />
    </Card>
  );
}

/**
 * The place on the app's map, as a still picture with its bubble; a tap opens the live map there.
 * Only the place itself is on it — no one's position. The still map cannot be moved, so the data's
 * credit is written on it.
 */
function PlaceMap({ place, center }: { place: geo.Place; center: LatLng }) {
  const { t } = useTranslation("map");
  const theme = useTheme();
  const mapStyle = useMapStyle();
  return (
    <Pressable
      testID="place-map"
      accessibilityRole="link"
      accessibilityLabel={t("actions.showOnMap")}
      onPress={() => router.push(wherePath({ placeId: place.id }) as Href)}
      className="h-48 overflow-hidden rounded-card"
      style={sticker(theme.colors)}
    >
      <View pointerEvents="none" className="flex-1">
        <MapLibre
          style={{ flex: 1 }}
          mapStyle={mapStyle}
          logo={false}
          attribution={false}
          compass={false}
          dragPan={false}
          touchZoom={false}
          touchRotate={false}
          touchPitch={false}
        >
          <Camera initialViewState={{ center: [center.lng, center.lat], zoom: 15 }} />
          <Marker id="place" lngLat={[center.lng, center.lat]} anchor="bottom">
            <PlaceBubble place={place} />
          </Marker>
        </MapLibre>
      </View>
      <Text className="absolute right-2 bottom-1 text-[10px] text-ink-soft">© OpenStreetMap</Text>
      <View
        pointerEvents="none"
        className="absolute top-3 right-3 flex-row items-center gap-1.5 rounded-full bg-surface px-3 py-2"
        style={sticker(theme.colors, "sm")}
      >
        <MapPinned size={14} color={theme.colors.ink} />
        <Text className="text-xs font-bold text-ink">{t("actions.showOnMap")}</Text>
      </View>
    </Pressable>
  );
}
