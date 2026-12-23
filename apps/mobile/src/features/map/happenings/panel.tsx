import type { Happening } from "@tokuly/core/happenings";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { nameOf, UserFace } from "#/components/identity";
import { mediaUrl } from "#/lib/config";
import { openHappening } from "./open";
import { useHappenings } from "./store";

/** The things of these on the layer now: what left it (a pin no longer seen) is not listed either. */
export function useShownHappenings(ids: readonly string[] | undefined): readonly Happening[] {
  const shown = useHappenings((state) => state.layer.shown);
  return ids ? shown.filter((thing) => ids.includes(thing.id)) : shown;
}

/** Everything at one pin or place, or on the whole map (`ids` unset). */
export function HappeningsPanel({ things }: { things: readonly Happening[] }) {
  const { t } = useTranslation("map");
  return (
    <View testID="happenings-panel" className="gap-1">
      {things.map((thing) => {
        const picture = mediaUrl(thing.picture);
        const what = thing.title || t(`happenings.kinds.${thing.kind}`);
        return (
          <Pressable
            key={thing.id}
            testID={`happening-${thing.kind}`}
            accessibilityRole="button"
            accessibilityLabel={[
              nameOf({ user: thing.user }),
              t(`happenings.kinds.${thing.kind}`),
              thing.title,
            ]
              .filter(Boolean)
              .join(" · ")}
            onPress={() => openHappening(thing)}
            className="min-h-14 flex-row items-center gap-3 rounded-2xl p-2 active:bg-surface-2"
          >
            <View>
              <UserFace link={false} user={thing.user} size="md" />
              <Text allowFontScaling={false} className="absolute -right-1.5 -bottom-1.5 text-base">
                {thing.emoji}
              </Text>
            </View>
            <View className="min-w-0 flex-1">
              <Text numberOfLines={2} className="text-xs font-bold text-ink-soft">
                {nameOf({ user: thing.user })}
              </Text>
              <Text numberOfLines={2} className="text-sm font-black text-ink">
                {what}
              </Text>
            </View>
            {picture && (
              <Image
                source={picture}
                contentFit="cover"
                style={{ width: 44, height: 44, borderRadius: 12 }}
              />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
