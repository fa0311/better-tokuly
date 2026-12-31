import { Link } from "@tanstack/react-router";
import { localized } from "@tokuly/core/quest";
import { ChevronRight } from "lucide-react";
import { Heading } from "#/components/ui/block";
import { Held, usePlace } from "#/components/ui/held";
import { EmojiText } from "#/features/emoji";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { NS, useUserCommunities } from "./api";
import { CommunityIcon } from "./parts";

/**
 * The public communities a person chose to show on their profile, as a row of chips, and the way to
 * all of them. When the row does not arrive, the profile's own card names a few in its place.
 */
function ProfileCommunities({ profile, user }: ProfileSectionProps) {
  const { t, i18n } = useTranslation(NS);
  const communities = useUserCommunities(user.id);
  const place = usePlace(communities);
  if (place === "waiting") return <Held />;
  const missed = place === "missed";
  const items = missed ? undefined : communities.items;
  const named = missed
    ? profile.cards.find((card) => card.kind === "community.memberships")
    : undefined;
  if (!items?.length && !named) return null;
  return (
    <section className="mt-5" aria-label={t("profile.title")}>
      <div className="flex min-h-11 items-center justify-between gap-3 px-1">
        <Heading level={4}>{t("profile.title")}</Heading>
        <Link
          to="/communities"
          search={{ member: user.id }}
          data-testid="profile-communities-all"
          className="inline-flex min-h-11 shrink-0 items-center text-sm font-black text-brand"
        >
          {t("profile.all")}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      {named && (
        <p className="truncate px-1 text-sm font-bold">{localized(named.text, i18n.language)}</p>
      )}
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {items?.map((c) => (
          <Link
            key={c.id}
            to="/g/$handle"
            params={{ handle: c.handle }}
            className="sticker-sm pressable flex shrink-0 items-center gap-2 rounded-2xl bg-surface py-1.5 pr-3.5 pl-1.5"
          >
            <CommunityIcon community={c} size="sm" className="border-0 shadow-none" />
            <span className="max-w-40 truncate text-sm font-bold">
              <EmojiText text={c.name} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default [
  { id: "community", slot: "card", order: 60, Component: ProfileCommunities },
] satisfies ProfileSection[];
