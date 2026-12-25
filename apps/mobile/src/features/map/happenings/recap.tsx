import { GeoJSONSource, Layer, Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import { compactAge, compactDuration } from "@tokuly/core/format";
import { type Happening, recapIn, recapListing, wayMeters } from "@tokuly/core/happenings";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useFormatDistance } from "#/features/settings/preferences";
import { useNow } from "#/lib/clock";
import { sticker, useTheme } from "#/lib/theme";
import { PanelSection } from "../panel-parts";
import { postClients } from "./find";
import { LAYERS, type Spot } from "./geometry";
import type { OpensOnMap } from "./open";
import { HappeningLines } from "./row";
import { useStanding } from "./standing";
import { useHappenings } from "./store";

/** The recap as the map has it now, first as it was handed over; `null` once it is not on it any more. */
function useRecapNow(handed: Happening): Happening | null {
  const whereId = handed.where?.id ?? "";
  const standing = useStanding();
  const { data } = useQuery(recapListing(postClients.happenings, whereId));
  return data ? recapIn(data, whereId, standing) : handed;
}

/** How far a trip was, how long, and when it was over: the line under its title. */
export function RecapFigures({ thing: handed }: { thing: Happening }) {
  const { i18n } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const clock = useNow();
  const { way, startedAt } = useRecapNow(handed) ?? handed;
  if (!way) return null;
  const lasted = way.startedAt && way.endedAt ? way.endedAt - way.startedAt : 0;
  return [
    formatDistance(wayMeters(way.points)),
    lasted > 0 && compactDuration(i18n.language, lasted),
    compactAge(i18n, way.endedAt ?? startedAt, clock),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * A trip that is over, as the web's: what was posted on the way. The map draws the way
 * (`RecapLayer`). When the recap leaves the map, the card does too.
 */
export function RecapPanel({
  thing: handed,
  onGone,
  ...opens
}: { thing: Happening; onGone(): void } & OpensOnMap) {
  const { t } = useTranslation("map");
  const now = useRecapNow(handed);
  const gone = now === null;
  useEffect(() => {
    if (gone) onGone();
  }, [gone, onGone]);
  const { way } = now ?? handed;
  if (!way) return null;
  return (
    <View testID="recap-panel">
      <PanelSection title={t("recap.along")}>
        {way.along.length > 0 ? (
          <HappeningLines things={way.along} {...opens} />
        ) : (
          <Text className="px-1 py-3 text-sm text-ink-soft">{t("recap.nothing")}</Text>
        )}
      </PanelSection>
    </View>
  );
}

const ROUND = { "line-cap": "round", "line-join": "round" } as const;

/** The way of a recap, drawn while it is open: the web's line, with a mark where each thing was posted. */
export function RecapLayer({ thing }: { thing: Happening }) {
  const way = useRecapNow(thing)?.way;
  // What is still on the layer has its bubble there; what is older has only this mark.
  const shown = useHappenings((state) => state.layer.shown);
  const points = way?.points;
  const line = useMemo(
    () => ({
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: (points ?? []).map(({ lng, lat }) => [lng, lat]),
      },
    }),
    [points],
  );
  if (!way) return null;
  const [from] = way.points;
  const to = way.points.at(-1);
  return (
    <>
      <GeoJSONSource id="recap" data={line}>
        <Layer
          id="recap-casing"
          type="line"
          layout={ROUND}
          paint={{ "line-color": "#17122b", "line-width": 8, "line-opacity": 0.9 }}
        />
        <Layer
          id="recap-line"
          type="line"
          layout={ROUND}
          paint={{ "line-color": "#7c5cff", "line-width": 5 }}
        />
      </GeoJSONSource>
      {from && <Stop id="from" at={from} />}
      {to && <Stop id="to" at={to} emoji="🏁" />}
      {way.along.map(({ id, at, emoji }) =>
        at === "pin" ? null : (
          <Stop
            key={id}
            id={id}
            at={at}
            emoji={shown.some((other) => other.id === id) ? undefined : emoji}
          />
        ),
      )}
    </>
  );
}

/** A point of the way: a dot, or what it is about. */
function Stop({ id, at, emoji }: { id: string; at: Spot; emoji?: string }) {
  const { colors } = useTheme();
  return (
    <Marker id={`recap-${id}`} lngLat={[at.lng, at.lat]} style={{ zIndex: LAYERS.place }}>
      <View testID="recap-stop" pointerEvents="none">
        {emoji ? (
          <View
            className="size-8 items-center justify-center rounded-full bg-surface"
            style={sticker(colors, "sm")}
          >
            <Text allowFontScaling={false} className="text-base">
              {emoji}
            </Text>
          </View>
        ) : (
          <View className="size-4 rounded-full border-[3px] border-ink bg-surface" />
        )}
      </View>
    </Marker>
  );
}
