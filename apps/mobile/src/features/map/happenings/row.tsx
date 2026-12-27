import { foundWords } from "@tokuly/core/drops";
import { compactAge } from "@tokuly/core/format";
import { type Happening, mayTakeOff } from "@tokuly/core/happenings";
import { Image } from "expo-image";
import { EllipsisVertical, MapPinOff } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { UserFace, useNameOf } from "#/components/identity";
import { useTakeOff } from "#/features/engagement/post-actions";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { type OpensOnMap, useOpenHappening } from "./open";
import { useUntil } from "./until";

/**
 * Things that happened, in a list over the map. A line that leaves takes none of the height along:
 * what is around the list, the close button of its sheet too, stays where it is.
 */
export function HappeningLines({
  things,
  unseen,
  ...opens
}: {
  things: readonly Happening[];
  /** Those marked as new. */
  unseen?: ReadonlySet<string>;
} & OpensOnMap) {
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
        <HappeningRow
          key={thing.id}
          thing={thing}
          unseen={unseen?.has(thing.id) ?? false}
          {...opens}
        />
      ))}
    </View>
  );
}

/** One thing that happened; a tap opens it. What can be done with a post is on its card. */
function HappeningRow({
  thing,
  unseen,
  ...opens
}: { thing: Happening; unseen: boolean } & OpensOnMap) {
  const { t } = useTranslation("map");
  const about = useAbout(thing);
  const open = useOpenHappening(opens);
  const viewerId = useMe()?.user?.id ?? "";
  const kind = thing.called ?? t(`happenings.kinds.${thing.kind}`);
  return (
    <View testID="happening-row" className="flex-row items-center">
      <Pressable
        testID={`happening-${thing.kind}`}
        accessibilityRole="button"
        accessibilityLabel={[
          unseen && t("happenings.unseen"),
          ...about,
          thing.user && kind,
          thing.title,
        ]
          .filter(Boolean)
          .join(" · ")}
        onPress={() => open(thing)}
        className="min-w-0 flex-1 rounded-2xl px-2 active:bg-surface-2"
      >
        <HappeningFace thing={thing} unseen={unseen} />
      </Pressable>
      {!thing.post && mayTakeOff(thing, viewerId) && <OwnMenu thing={thing} />}
    </View>
  );
}

/** Whose it is and when it was, or what it is and until when. */
function useAbout(thing: Happening): (string | undefined)[] {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const until = useUntil();
  const now = useNow();
  // Of a drop two have found, the two are who did it.
  const found = foundWords(thing.drop?.foundBy.map((user) => nameOf({ user })) ?? []);
  return thing.user
    ? [
        found ? t(found.key, found) : nameOf({ user: thing.user }),
        compactAge(i18n, thing.startedAt, now),
      ]
    : [thing.called ?? t(`happenings.kinds.${thing.kind}`), until(thing)];
}

/** Who did what, when, with its picture. */
export function HappeningFace({ thing, unseen = false }: { thing: Happening; unseen?: boolean }) {
  const { t } = useTranslation("map");
  const about = useAbout(thing);
  const picture = mediaUrl(thing.picture);
  return (
    <View className="min-h-14 flex-row items-center gap-3 py-2">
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
        {unseen && (
          <View
            testID="unseen"
            className="absolute -top-1 -left-1 size-3.5 rounded-full border-2 border-surface bg-danger"
          />
        )}
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={2} className="text-xs font-bold text-ink-soft">
          {about.filter(Boolean).join(" · ")}
        </Text>
        <Text numberOfLines={2} className="text-sm font-black text-ink">
          {(thing.title || thing.called) ?? t(`happenings.kinds.${thing.kind}`)}
        </Text>
      </View>
      {picture && (
        <Image
          source={picture}
          contentFit="cover"
          style={{ width: 44, height: 44, borderRadius: 12 }}
        />
      )}
    </View>
  );
}

/** Taking a thing of the viewer's that is no post (a check-in, a trip) off the map; the thing itself stays. */
function OwnMenu({ thing }: { thing: Happening }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const takeOff = useTakeOff();
  const [open, setOpen] = useState(false);
  const what = (thing.title || thing.called) ?? t(`happenings.kinds.${thing.kind}`);
  return (
    <>
      <IconButton
        testID="happening-menu"
        label={t("happenings.menu", { what })}
        icon={<EllipsisVertical size={20} color={colors["ink-soft"]} />}
        onPress={() => setOpen(true)}
      />
      <ActionSheet
        visible={open}
        title={what}
        actions={[
          {
            key: "take-off",
            label: t("happenings.takeOff"),
            icon: <MapPinOff size={20} color={colors.danger} />,
            destructive: true,
            onPress: () => void takeOff(thing.where?.id),
          },
        ]}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
