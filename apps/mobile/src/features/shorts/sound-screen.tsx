import { shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { type FeedContext, soundTitle } from "@tokuly/core/shorts";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Music2, Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserName, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { pictureUrl } from "#/lib/picture";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useShortList, useSound } from "./data";
import { ShortGrid, watch } from "./grid";

/** A sound: what it is and whose, the public shorts using it, newest first, and the way to make one more. */
export function SoundScreen({ soundId }: { soundId: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("shorts");
  const { colors } = useTheme();
  const context: FeedContext = { kind: "sound", key: soundId };
  const sound = useSound(soundId);
  const list = useShortList(context);
  const items = list.data?.pages.flatMap((page) => page.entries.map((entry) => entry.short)) ?? [];
  const waiting = [sound, list].find(notRead);
  if (waiting) return <NotRead query={waiting} />;
  const cover = pictureUrl(sound.data?.cover, 96);
  return (
    <View className="flex-1 bg-bg" testID="sound-screen">
      <ShortGrid
        shorts={items}
        onPress={(short) => watch(context, short)}
        onEnd={() => list.hasNextPage && void list.fetchNextPage()}
        header={
          <View className="gap-1 px-4 py-4">
            {/* The sound's picture, or a note in its place, as on the web. */}
            <View className="mb-1 size-20 items-center justify-center overflow-hidden rounded-3xl border-2 border-ink bg-pink">
              {cover ? (
                <Image
                  source={cover}
                  contentFit="cover"
                  style={{ position: "absolute", inset: 0 }}
                />
              ) : (
                <Music2 size={36} color={INK_ON_BRIGHT} />
              )}
            </View>
            <Text className="text-xl font-black text-ink">
              {sound.data
                ? soundTitle(sound.data, (name) => t("sound.original", { name }), nameOf)
                : ""}
            </Text>
            {sound.data && (
              <>
                {sound.data.kind !== shorts.SoundKind.ORIGINAL ? (
                  sound.data.artist ? (
                    <Text className="text-sm font-bold text-ink-soft">{sound.data.artist}</Text>
                  ) : null
                ) : sound.data.channel ? (
                  <UserName
                    channel={sound.data.channel}
                    size="sm"
                    className="font-bold text-ink-soft"
                  />
                ) : (
                  <Text className="text-sm font-bold text-ink-soft">{t("sound.originGone")}</Text>
                )}
                <Text className="text-sm text-ink-soft">
                  {t("sound.uses", {
                    count: Number(sound.data.useCount),
                    formatted: compactCount(Number(sound.data.useCount), i18n.language),
                  })}
                </Text>
                <View className="flex-row flex-wrap gap-2 pt-2">
                  {sound.data.reusable && (
                    <Button
                      testID="sound-use"
                      icon={<Plus size={18} color={colors["on-brand"]} />}
                      onPress={() =>
                        router.push({ pathname: "/shorts/new", params: { sound: soundId } })
                      }
                    >
                      {t("sound.use")}
                    </Button>
                  )}
                  {sound.data.originShortId ? (
                    <Button
                      testID="sound-origin"
                      variant="secondary"
                      onPress={() => router.push(`/shorts/shared/${sound.data?.originShortId}`)}
                    >
                      {t("sound.origin")}
                    </Button>
                  ) : null}
                </View>
              </>
            )}
          </View>
        }
        empty={<EmptyState emoji="🎧" title={t("sound.empty")} body={t("sound.emptyBody")} />}
      />
    </View>
  );
}
