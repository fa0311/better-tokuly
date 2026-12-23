import type { shorts } from "@tokuly/api";
import { Image } from "expo-image";
import { View } from "react-native";
import { BeingChecked } from "#/components/being-checked";
import { pictureUrl } from "#/lib/picture";
import { useOwnPicture } from "#/lib/withheld";

/** The cover of one of the viewer's own shorts, as a small picture in a list or beside a form. */
export function ShortCover({ short, width }: { short: shorts.Short | undefined; width: number }) {
  const { withheld, onError } = useOwnPicture(short?.cover, true);
  const uri = pictureUrl(short?.cover, width);
  return (
    <View
      className="aspect-[9/16] overflow-hidden rounded-xl border-2 border-ink bg-surface-3"
      style={[
        { width },
        // Only when there is one: an `undefined` here would still replace the class's colour.
        short?.cover?.dominantColor ? { backgroundColor: short.cover.dominantColor } : null,
      ]}
    >
      {withheld ? (
        <BeingChecked />
      ) : uri ? (
        <Image source={uri} onError={onError} style={{ flex: 1 }} contentFit="cover" />
      ) : null}
    </View>
  );
}
