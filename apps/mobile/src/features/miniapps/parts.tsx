import type { common } from "@tokuly/api";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Chip } from "#/components/card";
import { useNewest } from "#/components/identity";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { mediaUrl } from "#/lib/config";
import { INK_ON_BRIGHT } from "#/lib/theme";
import type { dev } from "./api";

/** A mini app's icon, or its initial on a tile. */
export function AppIcon({
  icon,
  name,
  size = 40,
}: {
  icon?: common.Image;
  name: string;
  size?: number;
}) {
  const fitting = [...(icon?.variants ?? [])]
    .sort((a, b) => a.size - b.size)
    .find((variant) => variant.size >= size * 3);
  const url = mediaUrl(fitting?.url || icon?.url);
  return (
    <View
      className="items-center justify-center overflow-hidden border-2 border-ink bg-sky"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.28) }}
    >
      {url ? (
        <Image source={url} style={{ width: "100%", height: "100%" }} contentFit="cover" />
      ) : (
        <Text
          className="font-black"
          style={{ color: INK_ON_BRIGHT, fontSize: Math.round(size * 0.42) }}
        >
          {Array.from(name.trim() || "?")[0]?.toUpperCase()}
        </Text>
      )}
    </View>
  );
}

/** The mark of a mini app for adults only. */
export function AdultsOnly() {
  return <Chip tone="danger">18+</Chip>;
}

/** The mark of a scope over location, private messages, money or the account itself. */
export function Sensitive() {
  const { t } = useTranslation("connectedApps");
  return <Chip tone="sun">{t("sensitive")}</Chip>;
}

/** The commands of a mini app, as they are typed in a chat. */
export function CommandList({ commands }: { commands: readonly dev.MiniAppCommand[] }) {
  const draw = useEmojiText();
  return (
    <View testID="mini-app-commands" className="gap-1.5">
      {commands.map(({ name, description }) => (
        <View key={name} className="rounded-2xl bg-surface-2 px-3.5 py-2.5">
          <Text className="text-sm font-black text-ink">/{name}</Text>
          <Text className="text-sm leading-5 text-ink-soft">{draw(description, 16)}</Text>
        </View>
      ))}
    </View>
  );
}

/** What a row of the store says of a mini app: its icon, its name, and what it is for or who made it. */
export function RowContent({ miniApp }: { miniApp: dev.MiniApp }) {
  const newest = useNewest();
  const draw = useEmojiText();
  const { t } = useTranslation("miniapps");
  return (
    <>
      <AppIcon icon={miniApp.icon} name={miniApp.name} />
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text numberOfLines={1} className="shrink text-base font-black text-ink">
            {draw(miniApp.name, 18)}
          </Text>
          {miniApp.adultsOnly && <AdultsOnly />}
        </View>
        <Text numberOfLines={1} className="text-xs text-ink-soft">
          {miniApp.description
            ? draw(miniApp.description, 14)
            : t("byline", {
                handle: newest({ user: miniApp.developer }).user?.handle ?? "",
              })}
        </Text>
      </View>
    </>
  );
}
