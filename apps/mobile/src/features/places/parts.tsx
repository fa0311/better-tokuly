import { type geo, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { labelMeta, placeEmoji } from "@tokuly/core/places";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Row } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { NS } from "./data";

/** The emoji of a place in its coloured sticker bubble. */
export function PlaceBubble({
  place,
  size = "md",
}: {
  place: Pick<geo.Place, "emoji" | "label">;
  size?: "md" | "lg";
}) {
  const { colors } = useTheme();
  return (
    <View
      className={`items-center justify-center ${labelMeta(place.label).tint} ${size === "lg" ? "size-16 rounded-3xl" : "size-12 rounded-2xl"}`}
      style={sticker(colors, "sm")}
    >
      <Text className={size === "lg" ? "text-3xl" : "text-2xl"}>{placeEmoji(place)}</Text>
    </View>
  );
}

/** One of the viewer's own or saved places in a list, leading to its page. */
export function PlaceRow({
  place,
  subtitle,
  trailing,
}: {
  place: geo.Place;
  subtitle?: string;
  trailing?: ReactNode;
}) {
  const { t, i18n } = useTranslation(NS);
  const lastVisit = toMillis(place.myLastVisitAt);
  const facts = [
    place.myVisitCount > 0 ? t("row.visits", { count: place.myVisitCount }) : "",
    lastVisit > 0 ? t("row.lastVisit", { age: compactAge(i18n, lastVisit) }) : "",
  ].filter(Boolean);
  return (
    <Row
      card
      testID={`place-${place.id}`}
      onPress={() => router.push(`/places/${place.id}`)}
      leading={<PlaceBubble place={place} />}
      title={place.name}
      note={subtitle || facts.join(" · ") || place.address || t("row.noVisits")}
      trailing={trailing}
      leads={!trailing}
    />
  );
}
