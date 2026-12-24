import { useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { type Happening, mayTakeOff, takeOffMap } from "@tokuly/core/happenings";
import { Image } from "expo-image";
import { EllipsisVertical, MapPinOff } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { nameOf, UserFace } from "#/components/identity";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { openHappening } from "./open";
import { useUntil } from "./until";

/**
 * Things that happened, in a list over the map. A line that leaves takes none of the height along:
 * what is around the list, the close button of its sheet too, stays where it is.
 */
export function HappeningLines({
  things,
  onReel,
}: {
  things: readonly Happening[];
  /** Something without a screen of its own plays in this person's reel. */
  onReel(userId: string): void;
}) {
  const [height, setHeight] = useState(0);
  return (
    <View
      className="gap-1"
      style={{ minHeight: height }}
      onLayout={({ nativeEvent: { layout } }) =>
        setHeight((before) => Math.max(before, layout.height))
      }
    >
      {things.map((thing) => (
        <HappeningRow key={thing.id} thing={thing} onReel={onReel} />
      ))}
    </View>
  );
}

/** One thing that happened; a tap opens it. */
function HappeningRow({ thing, onReel }: { thing: Happening; onReel(userId: string): void }) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const until = useUntil();
  const now = useNow();
  const viewerId = useMe()?.user?.id ?? "";
  const takeOff = useTakeOff();
  const [menu, setMenu] = useState(false);
  const picture = mediaUrl(thing.picture);
  const kind = thing.called ?? t(`happenings.kinds.${thing.kind}`);
  const what = thing.title || kind;
  const about = thing.user
    ? [nameOf({ user: thing.user }), compactAge(i18n, thing.startedAt, now)]
    : [kind, until(thing)];
  return (
    <View testID="happening-row" className="flex-row items-center">
      <Pressable
        testID={`happening-${thing.kind}`}
        accessibilityRole="button"
        accessibilityLabel={[...about, thing.user && kind, thing.title].filter(Boolean).join(" · ")}
        onPress={() => openHappening(thing, onReel)}
        className="min-h-14 min-w-0 flex-1 flex-row items-center gap-3 rounded-2xl p-2 active:bg-surface-2"
      >
        <View>
          {thing.user ? (
            <>
              <UserFace link={false} user={thing.user} size="md" />
              <Text allowFontScaling={false} className="absolute -right-1.5 -bottom-1.5 text-base">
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
            {about.filter(Boolean).join(" · ")}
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
        <>
          <IconButton
            testID="happening-menu"
            label={t("happenings.menu", { what })}
            icon={<EllipsisVertical size={20} color={colors["ink-soft"]} />}
            onPress={() => setMenu(true)}
          />
          <ActionSheet
            visible={menu}
            title={what}
            actions={[
              {
                key: "take-off",
                label: t("happenings.takeOff"),
                icon: <MapPinOff size={20} color={colors.danger} />,
                destructive: true,
                onPress: () => void takeOff(thing),
              },
            ]}
            onClose={() => setMenu(false)}
          />
        </>
      )}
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
