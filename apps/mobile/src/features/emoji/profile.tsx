import { findEmoji } from "@tokuly/core/emoji";
import { localized } from "@tokuly/core/quest";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useCatalog } from "./catalog";
import { EmojiImage } from "./emoji-image";

/**
 * How many emoji of the catalogue the person made, and the newest of them, leading to all of them.
 * It comes with the profile; who made none has no card. The pictures are the catalogue's, which knows
 * the ones to blur, each in room that is there before it.
 */
function ProfileEmoji({ profile, user }: ProfileSectionProps) {
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  const catalog = useCatalog();
  const card = profile.cards.find(({ kind }) => kind === "emoji.author");
  if (!card) return null;
  const title = localized(card.title, i18n.language);
  const text = localized(card.text, i18n.language);
  const newest = card.data.newest?.split(" ") ?? [];
  return (
    <Pressable
      testID="profile-emoji"
      accessibilityRole="link"
      accessibilityLabel={`${title} ${text}`}
      onPress={() => router.push(`/emoji?author=${user.id}`)}
      className="min-h-18 flex-row items-center gap-3 rounded-card bg-surface p-3 active:opacity-70"
    >
      <View className="min-w-0 flex-1 px-1">
        <Text numberOfLines={1} className="text-sm font-bold text-ink-soft">
          {title}
        </Text>
        <Text numberOfLines={1} className="font-black text-ink">
          {text}
        </Text>
      </View>
      <View className="flex-row gap-1.5">
        {newest.map((code) => {
          const entry = findEmoji(catalog, code);
          return (
            <View key={code} className="size-8">
              {entry && <EmojiImage entry={entry} size={32} />}
            </View>
          );
        })}
      </View>
      <ChevronRight size={20} color={colors["ink-soft"]} />
    </Pressable>
  );
}

export default [
  { id: "emoji", slot: "card", order: 65, Component: ProfileEmoji },
] satisfies ProfileSection[];
