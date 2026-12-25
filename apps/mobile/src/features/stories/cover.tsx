import type { common } from "@tokuly/api";
import { Image } from "expo-image";
import { Link2 } from "lucide-react-native";
import { useId } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";

/** What stands behind a card in a story, and for a story that has no picture; it fills its place. */
export function StoryGround() {
  const id = useId();
  const { colors } = useTheme();
  return (
    <View testID="story-ground" pointerEvents="none" className="absolute inset-0">
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.sun} />
            <Stop offset="0.5" stopColor={colors.pink} />
            <Stop offset="1" stopColor={colors.brand} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** The picture of a story or a highlight, filling its tile; one of things only shows the ground of its cards. */
export function StoryCover({
  image,
  width,
  opacity = 1,
}: {
  image: common.Image | undefined;
  /** How wide the tile is, in points. */
  width: number;
  opacity?: number;
}) {
  const picture = pictureUrl(image, width);
  return (
    <View className="absolute inset-0 items-center justify-center" style={{ opacity }}>
      {picture ? (
        <Image source={picture} contentFit="cover" style={{ width: "100%", height: "100%" }} />
      ) : (
        <>
          <StoryGround />
          <Link2 color="white" size={Math.min(40, width / 3)} />
        </>
      )}
    </View>
  );
}
