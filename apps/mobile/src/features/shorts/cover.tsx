import type { shorts } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { View } from "react-native";
import { mediaUrl } from "#/lib/config";

/** The cover of a short as a small picture in a list or beside a form. */
export function ShortCover({ short, width }: { short: shorts.Short | undefined; width: number }) {
  const uri = mediaUrl(imageUrl(short?.cover, width));
  return (
    <View
      className="aspect-[9/16] overflow-hidden rounded-xl border-2 border-ink bg-surface-3"
      style={{ width, backgroundColor: short?.cover?.dominantColor || undefined }}
    >
      {uri ? <Image source={uri} style={{ flex: 1 }} contentFit="cover" /> : null}
    </View>
  );
}
