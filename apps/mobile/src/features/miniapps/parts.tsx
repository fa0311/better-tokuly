import type { common } from "@tokuly/api";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useNewest } from "#/components/identity";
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
  return (
    <View className="h-6 justify-center self-start rounded-full bg-danger px-2.5">
      <Text className="text-xs font-bold text-white">18+</Text>
    </View>
  );
}

/** The mark of a scope over location, private messages, money or the account itself. */
export function Sensitive() {
  const { t } = useTranslation("mobile");
  return (
    <View className="h-6 justify-center self-start rounded-full bg-sun px-2.5">
      <Text className="text-xs font-bold" style={{ color: INK_ON_BRIGHT }}>
        {t("miniApps.consent.sensitive")}
      </Text>
    </View>
  );
}

/** What a row of the store says of a mini app: its icon, its name, and what it is for or who made it. */
export function RowContent({ miniApp }: { miniApp: dev.MiniApp }) {
  const newest = useNewest();
  const { t } = useTranslation("mobile");
  return (
    <>
      <AppIcon icon={miniApp.icon} name={miniApp.name} />
      <View className="min-w-0 flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text numberOfLines={1} className="shrink text-base font-black text-ink">
            {miniApp.name}
          </Text>
          {miniApp.adultsOnly && <AdultsOnly />}
        </View>
        <Text numberOfLines={1} className="text-xs text-ink-soft">
          {miniApp.description ||
            t("miniApps.byline", {
              handle: newest({ user: miniApp.developer }).user?.handle ?? "",
            })}
        </Text>
      </View>
    </>
  );
}
