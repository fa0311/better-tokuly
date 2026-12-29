import { findEmoji } from "@tokuly/core/emoji";
import { localized } from "@tokuly/core/quest";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Row } from "#/components/page";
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
  const catalog = useCatalog();
  const card = profile.cards.find(({ kind }) => kind === "emoji.author");
  if (!card) return null;
  const title = localized(card.title, i18n.language);
  const text = localized(card.text, i18n.language);
  const newest = card.data.newest?.split(" ") ?? [];
  return (
    <Row
      card
      testID="profile-emoji"
      accessibilityLabel={`${title} ${text}`}
      link={`/emoji?author=${user.id}`}
      title={title}
      note={text}
      trailing={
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
      }
    />
  );
}

export default [
  { id: "emoji", slot: "card", order: 65, Component: ProfileEmoji },
] satisfies ProfileSection[];
