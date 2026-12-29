import { localized } from "@tokuly/core/quest";
import { schoolLines } from "@tokuly/core/school";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useNameOf } from "#/components/identity";
import { hrefOf } from "#/features/navigation/destinations";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { CheerButton } from "./studying-friends";

/**
 * 勉強中 (with a cheer for friends) and the class that is on or next, as on the web; an exam is a
 * line of あと◯日 (`plans`).
 * The server decides which of them the viewer may see; nothing is drawn when it sent none.
 */
function SchoolCards({ profile, user, isSelf }: ProfileSectionProps) {
  const nameOf = useNameOf();
  const { i18n } = useTranslation();
  const lines = schoolLines(profile.cards, isSelf);
  if (lines.length === 0) return null;
  return (
    <View testID="profile-school" className="gap-2">
      {lines.map(({ card, studying, emoji, leads }) => {
        return (
          // Drawn by hand: a card of a profile, in the colour of what it tells
          <View
            key={card.kind}
            className={`min-h-14 flex-row items-center gap-3 rounded-2xl px-4 py-2.5 ${studying ? "bg-brand-soft" : "bg-surface"}`}
          >
            <Pressable
              testID={`profile-${card.kind}`}
              accessible={leads}
              accessibilityRole={leads ? "link" : undefined}
              disabled={!leads}
              onPress={() => router.push(hrefOf(card.path) as never)}
              className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-70"
            >
              <Text className="text-2xl">{emoji}</Text>
              <View className="min-w-0 flex-1">
                <Text className="text-xs font-black text-ink-soft">
                  {localized(card.title, i18n.language)}
                </Text>
                <Text numberOfLines={1} className="font-black text-ink">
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
