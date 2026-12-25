import { localized } from "@tokuly/core/quest";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useNameOf } from "#/components/identity";
import { hrefOf } from "#/features/navigation/destinations";
import { INK_ON_BRIGHT } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { CheerButton } from "./studying-friends";

const STYLE: Record<string, { emoji: string; className: string; bright?: boolean }> = {
  "school.studying": { emoji: "📖", className: "bg-brand-soft" },
  "school.now": { emoji: "🏫", className: "bg-surface" },
  "school.exam": { emoji: "📝", className: "bg-sun", bright: true },
};

/**
 * 勉強中 (with a cheer for friends), the class that is on or next, and テスト期間, as on the web.
 * The server decides which of them the viewer may see; nothing is drawn when it sent none.
 */
function SchoolCards({ profile, user, isSelf }: ProfileSectionProps) {
  const nameOf = useNameOf();
  const { i18n } = useTranslation();
  const cards = profile.cards
    .filter((card) => card.kind in STYLE)
    .sort((a, b) => a.order - b.order);
  if (cards.length === 0) return null;
  return (
    <View testID="profile-school" className="gap-2">
      {cards.map((card) => {
        const style = STYLE[card.kind];
        const color = style?.bright ? { color: INK_ON_BRIGHT } : undefined;
        const studying = card.kind === "school.studying";
        const leads = Boolean(card.path) && (isSelf || !studying || Boolean(card.data.room_id));
        return (
          <View
            key={card.kind}
            className={`min-h-14 flex-row items-center gap-3 rounded-2xl px-4 py-2.5 ${style?.className}`}
          >
            <Pressable
              testID={`profile-${card.kind}`}
              accessible={leads}
              accessibilityRole={leads ? "link" : undefined}
              disabled={!leads}
              onPress={() => router.push(hrefOf(card.path) as never)}
              className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-70"
            >
              <Text className="text-2xl">
                {studying && card.data.resting === "true" ? "☕" : style?.emoji}
              </Text>
              <View className="min-w-0 flex-1">
                <Text className="text-xs font-black text-ink-soft" style={color}>
                  {localized(card.title, i18n.language)}
                </Text>
                <Text numberOfLines={1} className="font-black text-ink" style={color}>
                  {localized(card.text, i18n.language)}
                </Text>
              </View>
            </Pressable>
            {studying && !isSelf && <CheerButton userId={user.id} name={nameOf({ user })} />}
          </View>
        );
      })}
    </View>
  );
}

export default [
  { id: "school", slot: "status", order: 10, Component: SchoolCards },
] satisfies ProfileSection[];
