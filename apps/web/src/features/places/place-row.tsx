import { type geo, toMillis } from "@tokuly/api";
import { labelMeta, placeEmoji } from "@tokuly/core/places";
import type { ComponentProps, ReactNode } from "react";
import { IconTile } from "#/components/ui/icon-tile";
import { Row } from "#/components/ui/row";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";

/** The emoji of a place in its coloured sticker bubble. */
export function PlaceBubble({
  place,
  size = "xl",
}: {
  place: Pick<geo.Place, "emoji" | "label">;
  size?: ComponentProps<typeof IconTile>["size"];
}) {
  return (
    <IconTile tint={labelMeta(place.label).tint} size={size} aria-hidden>
      {placeEmoji(place)}
    </IconTile>
  );
}

/** One of the viewer's own or saved places in a list, leading to its page. */
export function PlaceRow({
  place,
  subtitle,
  trailing,
}: {
  place: geo.Place;
  subtitle?: ReactNode;
  trailing?: ReactNode;
}) {
  const { t, i18n } = useTranslation("places");
  const lastVisit = toMillis(place.myLastVisitAt);
  const facts = [
    place.myVisitCount > 0 ? t("row.visits", { count: place.myVisitCount }) : "",
    lastVisit > 0 ? t("row.lastVisit", { age: compactAge(i18n, lastVisit) }) : "",
  ].filter(Boolean);
  return (
    <Row
      card
      link={{ to: "/places/$placeId", params: { placeId: place.id } }}
      leading={<PlaceBubble place={place} />}
      title={place.name}
      note={subtitle ?? (facts.join(" · ") || place.address || t("row.noVisits"))}
      trailing={trailing}
      leads={!trailing}
    />
  );
}
