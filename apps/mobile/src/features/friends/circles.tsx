import { useQuery } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { circleBg, circleKeys, isCloseFriends } from "@tokuly/core/friends";
import { Star } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { api } from "#/lib/api";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";

export const circleClient = () => api().service(social.CircleService);

/** The viewer's circles: 親しいともだち first, then their own lists in their order. */
export function useCircles() {
  return useQuery({
    queryKey: circleKeys.list,
    queryFn: async () => (await circleClient().listCircles({})).circles,
  });
}

/** What a circle is called: close friends has the app's own words for it. */
export function useCircleName() {
  const { t } = useTranslation("circles");
  return (circle: social.Circle) => (isCloseFriends(circle) ? t("closeFriends") : circle.name);
}

/** The circle's bubble: the green star for close friends, its emoji (or initial) otherwise. */
export function CircleBadge({ circle, large }: { circle: social.Circle; large?: boolean }) {
  const { colors } = useTheme();
  const size = large ? "size-14" : "size-11";
  if (isCloseFriends(circle))
    return (
      <View
        importantForAccessibility="no-hide-descendants"
        className={`${size} items-center justify-center rounded-full bg-success`}
        style={sticker(colors, "sm")}
      >
        <Star size={large ? 30 : 24} color="#ffffff" fill="#ffffff" />
      </View>
    );
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      className={`${size} items-center justify-center rounded-full ${circleBg(circle.color)}`}
      style={sticker(colors, "sm")}
    >
      <Text
        className={`${large ? "text-3xl" : "text-xl"} font-black`}
        style={{ color: INK_ON_BRIGHT }}
      >
        {circle.emoji || [...circle.name][0] || "•"}
      </Text>
    </View>
  );
}
