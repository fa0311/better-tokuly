import { StaticMapImageManager } from "@maplibre/maplibre-react-native";
import type { MapPoint } from "@tokuly/core/map";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useMapStyle } from "#/lib/map-style";
import { sticker, useTheme } from "#/lib/theme";

/** As much of the map as the web's picture shows: that one is drawn twice as wide, one step nearer. */
const ZOOM = 14;
const KEPT = 40;
/** The snapshotter says nothing when it fails: a picture asked for this long ago is asked for anew. */
const GIVE_UP_MS = 15_000;

/** In memory only: where people meet is not written into the app's files. */
const pictures = new Map<string, { style: string; picture: Promise<string> }>();

function pictureOf(
  { lat, lng }: MapPoint,
  size: { width: number; height: number },
  mapStyle: string,
): Promise<string> {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)},${size.width}x${size.height}`;
  const kept = pictures.get(key);
  if (kept?.style === mapStyle) return kept.picture;
  let timer: ReturnType<typeof setTimeout>;
  const picture = Promise.race([
    StaticMapImageManager.createImage({
      center: [lng, lat],
      zoom: ZOOM,
      mapStyle,
      ...size,
      output: "base64",
      logo: false,
    }),
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("no picture of the map")), GIVE_UP_MS);
    }),
  ]).finally(() => clearTimeout(timer));
  pictures.delete(key);
  pictures.set(key, { style: mapStyle, picture });
  picture.catch(() => pictures.get(key)?.picture === picture && pictures.delete(key));
  if (pictures.size > KEPT) pictures.delete(pictures.keys().next().value!);
  return picture;
}

/**
 * A picture of the map around a point with a pin on it, for a card in a list: an image, not a live
 * map (`PlaceMap`). It has its room before it is drawn, and the pin stands there without it too.
 */
export function StillMap({
  point,
  width,
  height,
}: {
  point: MapPoint;
  width: number;
  height: number;
}) {
  const { colors } = useTheme();
  const mapStyle = useMapStyle();
  const [drawn, setDrawn] = useState<string>();
  const { lat, lng } = point;
  useEffect(() => {
    let gone = false;
    setDrawn(undefined);
    pictureOf({ lat, lng }, { width, height }, mapStyle).then(
      (picture) => !gone && setDrawn(picture),
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [lat, lng, width, height, mapStyle]);
  return (
    <View testID="still-map" className="bg-surface-3" style={{ width, height }}>
      {drawn && (
        <Image source={drawn} cachePolicy="memory" contentFit="cover" style={{ width, height }} />
      )}
      <View className="absolute inset-x-0 items-center" style={{ bottom: height / 2 }}>
        <View
          className="size-9 items-center justify-center rounded-xl bg-surface"
          style={sticker(colors, "sm")}
        >
          <Text allowFontScaling={false} className="text-lg">
            📍
          </Text>
        </View>
        <View className="h-2 w-[3px] bg-ink" />
      </View>
    </View>
  );
}
