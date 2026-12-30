import type { chat } from "@tokuly/api";
import { lazy, Suspense, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

/**
 * The map is loaded when a place is opened or about to be shared, not with every conversation:
 * most messages are not places.
 */
export const PlaceView = lazy(() =>
  import("./place").then((place) => ({ default: place.PlaceView })),
);
export const PlaceShare = lazy(() =>
  import("./place").then((place) => ({ default: place.PlaceShare })),
);

const StillMap = lazy(() =>
  import("#/features/map/still-map").then((map) => ({ default: map.StillMap })),
);

/** As the web's card: 240 wide with its line of 2 on each side. */
const WIDTH = 236;
const HEIGHT = 96;

/** A place in a message: the map around it as a picture, its name, and a tap opens it on the map. */
export function PlaceCard({
  place,
  onLongPress,
}: {
  place: chat.LocationShare;
  /** The message's menu. */
  onLongPress?(): void;
}) {
  const { t } = useTranslation("chat");
  const [open, setOpen] = useState(false);
  const room = <View className="bg-surface-3" style={{ width: WIDTH, height: HEIGHT }} />;
  return (
    <>
      <Pressable
        testID="message-place"
        accessibilityRole="button"
        accessibilityLabel={`${place.name || t("location.shared")} · ${t("location.open")}`}
        onPress={() => setOpen(true)}
        onLongPress={onLongPress}
        delayLongPress={300}
        className="max-w-full overflow-hidden rounded-2xl border-2 border-line bg-surface"
        style={{ width: WIDTH + 4 }}
      >
        {place.position ? (
          <Suspense fallback={room}>
            <StillMap point={place.position} width={WIDTH} height={HEIGHT} />
          </Suspense>
        ) : (
          room
        )}
        <View className="px-3 py-2">
          <Text numberOfLines={1} className="text-sm font-black text-ink">
            {place.name || t("location.shared")}
          </Text>
          <Text numberOfLines={1} className="text-xs text-ink-soft">
            {place.address || t("location.open")}
          </Text>
        </View>
      </Pressable>
      {open && (
        <Suspense fallback={null}>
          <PlaceView place={place} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
