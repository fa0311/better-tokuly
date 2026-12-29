import { findEmoji } from "@tokuly/core/emoji";
import { localized } from "@tokuly/core/quest";
import { Row } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useCatalog } from "./catalog";
import { EmojiImage } from "./emoji";

/**
 * How many emoji of the catalogue the person made, and the newest of them, leading to all of them.
 * It comes with the profile; who made none has no card. The pictures are the catalogue's, which knows
 * the ones to blur, each in room that is there before it.
 */
function ProfileEmoji({ profile, user }: ProfileSectionProps) {
  const { i18n } = useTranslation("emoji");
  const catalog = useCatalog();
  const card = profile.cards.find(({ kind }) => kind === "emoji.author");
  if (!card) return null;
  const newest = card.data.newest?.split(" ") ?? [];
  return (
    <Row
      card
      link={{ to: "/emoji", search: { author: user.id } }}
      data-testid="profile-emoji"
      className="mt-5"
      title={localized(card.title, i18n.language)}
      note={localized(card.text, i18n.language)}
      trailing={
        <span aria-hidden className="flex shrink-0 gap-1.5">
          {newest.map((code) => {
            const emoji = findEmoji(catalog, code);
            return (
              <span key={code} className="grid size-8 place-items-center">
                {emoji && <EmojiImage emoji={emoji} size={32} className="size-8 align-middle" />}
              </span>
            );
          })}
        </span>
      }
    />
  );
}

export default [
  { id: "emoji", slot: "card", order: 65, Component: ProfileEmoji },
] satisfies ProfileSection[];
