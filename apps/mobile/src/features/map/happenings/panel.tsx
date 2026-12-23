import { Image } from "expo-image";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { nameOf, UserFace } from "#/components/identity";
import { mediaUrl } from "#/lib/config";
import { openHappening } from "./open";
import { useHappenings } from "./store";
import { useUntil } from "./until";

/**
 * Everything at one pin or place, or on the whole map (`ids` unset). What left
 * the layer (a pin no longer seen) is not listed either; with the last of it
 * the list closes.
 */
export function HappeningsPanel({
  ids,
  onEmpty,
  onReel,
}: {
  ids: readonly string[] | undefined;
  onEmpty(): void;
  /** Something without a screen of its own plays in this person's reel. */
  onReel(userId: string): void;
}) {
  const { t } = useTranslation("map");
  const until = useUntil();
  const shown = useHappenings((state) => state.layer.shown);
  const things = ids ? shown.filter((thing) => ids.includes(thing.id)) : shown;
  const empty = things.length === 0;
  useEffect(() => {
    if (empty) onEmpty();
  }, [empty, onEmpty]);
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
              thing.user && nameOf({ user: thing.user }),
              t(`happenings.kinds.${thing.kind}`),
              thing.title,
              until(thing),
            ]
              .filter(Boolean)
              .join(" · ")}
            onPress={() => openHappening(thing, onReel)}
            className="min-h-14 flex-row items-center gap-3 rounded-2xl p-2 active:bg-surface-2"
          >
            <View>
              {thing.user ? (
                <>
                  <UserFace link={false} user={thing.user} size="md" />
                  <Text
                    allowFontScaling={false}
                    className="absolute -right-1.5 -bottom-1.5 text-base"
                  >
                    {thing.emoji}
                  </Text>
                </>
              ) : (
                <View className="size-11 items-center justify-center rounded-2xl bg-surface-2">
                  <Text allowFontScaling={false} className="text-xl">
                    {thing.emoji}
                  </Text>
                </View>
              )}
            </View>
            <View className="min-w-0 flex-1">
              <Text numberOfLines={2} className="text-xs font-bold text-ink-soft">
                {thing.user
                  ? nameOf({ user: thing.user })
                  : [t(`happenings.kinds.${thing.kind}`), until(thing)].filter(Boolean).join(" · ")}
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
