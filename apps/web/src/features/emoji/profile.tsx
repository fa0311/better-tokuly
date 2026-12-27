import { Link } from "@tanstack/react-router";
import { findEmoji } from "@tokuly/core/emoji";
import { localized } from "@tokuly/core/quest";
import { ChevronRight } from "lucide-react";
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
    <Link
      to="/emoji"
      search={{ author: user.id }}
      data-testid="profile-emoji"
      className="pressable sticker mt-5 flex min-h-18 items-center gap-3 rounded-card bg-surface p-3"
    >
      <span className="min-w-0 flex-1 px-1">
        <span className="block truncate text-sm font-bold text-ink-soft">
          {localized(card.title, i18n.language)}
        </span>
        <span className="block truncate font-black">{localized(card.text, i18n.language)}</span>
      </span>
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
      <ChevronRight className="size-5 shrink-0 text-ink-soft" aria-hidden />
    </Link>
  );
}

export default [
  { id: "emoji", slot: "card", order: 65, Component: ProfileEmoji },
] satisfies ProfileSection[];
