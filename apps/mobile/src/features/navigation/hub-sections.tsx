import type { HubEntry } from "@tokuly/core/navigation";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { CountBadge } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { useBadges } from "#/seams/badges";
import { HUB } from "#/seams/hub";
import { hrefOf } from "./destinations";
import { NAV_ICONS } from "./nav-icon";

/**
 * The hub: the entries of `@tokuly/core/navigation` in their titled sections, as tiles two
 * abreast, each with its icon, tint and count: the web's `HubSections`, drawn the same.
 */
export function HubSections() {
  const { t } = useTranslation();
  const badges = useBadges();
  return (
    <View className="gap-6">
      {HUB.map((section) => (
        <View key={section.id} className="gap-2.5">
          <Text accessibilityRole="header" className="px-1 text-lg font-black text-ink">
            {t(`common:hub.sections.${section.id}`)}
          </Text>
          <View className="flex-row flex-wrap gap-2.5">
            {section.entries.map((entry) => (
              <HubTile
                key={entry.id}
                entry={entry}
                count={entry.badge ? (badges[entry.badge] ?? 0) : 0}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

function HubTile({ entry, count }: { entry: HubEntry; count: number }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const Icon = NAV_ICONS[entry.icon];
  const label = t(entry.label);
  return (
    <Pressable
      testID={`me-${entry.id}`}
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? `${label} ${count}` : label}
      onPress={() => router.push(hrefOf(entry.path) as never)}
      // Two abreast: half the row, less half the gap between them.
      style={[sticker(colors, "sm"), { flexBasis: "45%", flexGrow: 1 }]}
      className="h-[68px] flex-row items-center gap-2.5 rounded-card bg-surface px-3 active:bg-surface-2"
    >
      <View>
        <View
          className={`size-11 items-center justify-center rounded-2xl border-2 border-ink ${TINT_CLASS[entry.tint]}`}
        >
          <Icon size={22} color="#17122b" />
        </View>
        {count > 0 && (
          <View className="absolute -top-1.5 -right-1.5">
            <CountBadge count={count} />
          </View>
        )}
      </View>
      <Text className="flex-1 text-[15px] leading-tight font-black text-ink" numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}
