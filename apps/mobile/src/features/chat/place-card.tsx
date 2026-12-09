import type { chat } from "@tokuly/api";
import { MapPin } from "lucide-react-native";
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

/** A place in a message: its name, and a tap opens it on the map. */
export function PlaceCard({ place, mine }: { place: chat.LocationShare; mine: boolean }) {
  const { t } = useTranslation("chat");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        testID="message-place"
        accessibilityRole="button"
        accessibilityLabel={`${place.name || t("location.shared")} · ${t("location.open")}`}
        onPress={() => setOpen(true)}
        className="w-56 max-w-full flex-row items-center gap-3"
      >
        <View className="size-11 items-center justify-center rounded-full bg-pink">
          <MapPin size={22} color="#ffffff" />
        </View>
        <View className="min-w-0 flex-1">
          <Text
            numberOfLines={1}
            className={`text-sm font-black ${mine ? "text-on-brand" : "text-ink"}`}
          >
            {place.name || t("location.shared")}
          </Text>
          <Text
            numberOfLines={1}
            className={`text-xs ${mine ? "text-on-brand/75" : "text-ink-soft"}`}
          >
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
