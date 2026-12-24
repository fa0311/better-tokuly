import { useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { type Happening, mayTakeOff, takeOffMap } from "@tokuly/core/happenings";
import { Image } from "expo-image";
import { EllipsisVertical, MapPinOff } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { nameOf, UserFace } from "#/components/identity";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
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
  const { shown, viewerId } = useHappenings((state) => state.layer);
  const { colors } = useTheme();
  const takeOff = useTakeOff();
  // A line that leaves takes none of the sheet's height along.
  const [height, setHeight] = useState(0);
  const [menuFor, setMenuFor] = useState<Happening>();
  const things = ids ? shown.filter((thing) => ids.includes(thing.id)) : shown;
  const empty = things.length === 0;
  useEffect(() => {
    if (empty) onEmpty();
  }, [empty, onEmpty]);
  return (
    <View
      testID="happenings-panel"
      className="gap-1"
      style={{ minHeight: height }}
      onLayout={({ nativeEvent: { layout } }) =>
        setHeight((before) => Math.max(before, layout.height))
      }
    >
      {things.map((thing) => {
        const picture = mediaUrl(thing.picture);
        const what = thing.title || t(`happenings.kinds.${thing.kind}`);
        return (
          <View key={thing.id} className="flex-row items-center">
            <Pressable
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
              className="min-h-14 min-w-0 flex-1 flex-row items-center gap-3 rounded-2xl p-2 active:bg-surface-2"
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
                    : [t(`happenings.kinds.${thing.kind}`), until(thing)]
                        .filter(Boolean)
                        .join(" · ")}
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
            {mayTakeOff(thing, viewerId) && (
              <IconButton
                testID="happening-menu"
                label={t("happenings.menu", { what })}
                icon={<EllipsisVertical size={20} color={colors["ink-soft"]} />}
                onPress={() => setMenuFor(thing)}
              />
            )}
          </View>
        );
      })}
      <ActionSheet
        // Its thing may leave the map while the menu is open.
        visible={menuFor !== undefined && things.some(({ id }) => id === menuFor.id)}
        title={menuFor && (menuFor.title || t(`happenings.kinds.${menuFor.kind}`))}
        actions={[
          {
            key: "take-off",
            label: t("happenings.takeOff"),
            icon: <MapPinOff size={20} color={colors.danger} />,
            destructive: true,
            onPress: () => menuFor && void takeOff(menuFor),
          },
        ]}
        onClose={() => setMenuFor(undefined)}
      />
    </View>
  );
}

/** Takes one of the viewer's own things off everybody's map; the thing itself stays. */
function useTakeOff(): (thing: Happening) => Promise<void> {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  return async ({ where }) => {
    try {
      const done = await asAccount(async ({ api }) => {
        await takeOffMap(queryClient, () => api.service(geo.WhereService), where?.id ?? "");
        return true;
      });
      if (done) toast.success(t("happenings.takenOff"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "map" }));
    }
  };
}
