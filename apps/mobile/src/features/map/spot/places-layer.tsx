import { Marker } from "@maplibre/maplibre-react-native";
import type { geo } from "@tokuly/api";
import { labelMeta, placeEmoji } from "@tokuly/core/places";
import { Pressable, Text, View } from "react-native";
import { useFavoritePlaces, useMyPlaces } from "#/features/places/data";
import { useTheme } from "#/lib/theme";
import { LAYERS } from "../happenings/geometry";

/** The places show from the zoom at which a neighbourhood fills the screen: further out they would cover it. */
export const PLACES_ZOOM = 12.5;

/** The viewer's own and favorite places, small and under every person's pin. A tap opens the place's sheet. */
export function PlacesLayer({
  opened,
  onOpen,
}: {
  /** The one whose sheet is open: it has its mark. */
  opened: string | undefined;
  onOpen(place: geo.Place): void;
}) {
  const { colors } = useTheme();
  const mine = useMyPlaces();
  const saved = useFavoritePlaces();
  const places = new Map<string, geo.Place>();
  for (const place of [
    ...(mine.data?.places ?? []),
    ...(saved.data?.pages.flatMap((page) => page.places) ?? []),
  ])
    if (place.center && place.id !== opened) places.set(place.id, place);
  return [...places.values()].map((place) => (
    <Marker
      key={place.id}
      id={`place-${place.id}`}
      lngLat={[place.center?.lng ?? 0, place.center?.lat ?? 0]}
      style={{ zIndex: LAYERS.place }}
    >
      <Pressable
        testID={`place-pin-${place.id}`}
        accessibilityRole="button"
        accessibilityLabel={place.name}
        onPress={() => onOpen(place)}
        className="size-11 items-center justify-center active:opacity-70"
      >
        <View
          className={`size-8 items-center justify-center rounded-full border-2 ${labelMeta(place.label).tint}`}
          style={{ borderColor: colors.ink }}
        >
          <Text allowFontScaling={false} className="text-base">
            {placeEmoji(place)}
          </Text>
        </View>
      </Pressable>
    </Marker>
  ));
}
