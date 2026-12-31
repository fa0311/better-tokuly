import { Link } from "@tanstack/react-router";
import { type ComponentType, Suspense } from "react";
import { CountBadge } from "#/components/ui/badge";
import { Heading } from "#/components/ui/block";
import { FitText } from "#/components/ui/fit-text";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { HUB_NAMESPACES, type HubTile, hubSections } from "#/seams/hub";
import { useBadge } from "#/stores/badges";

/**
 * The hub: the entries of `@tokuly/core/navigation` in their titled sections,
 * each with its icon, tint and count, and a feature's own card in place of its
 * tile where it has one (`cards`, from `#/seams/hub-cards`).
 */
export function HubSections({ cards }: { cards?: Record<string, ComponentType> }) {
  // The page shows its cards with the tiles, so nothing moves when a card arrives.
  return (
    <Suspense fallback={null}>
      <Sections cards={cards} />
    </Suspense>
  );
}

function Sections({ cards }: { cards?: Record<string, ComponentType> }) {
  // The section titles follow the language; the tiles' own labels are read while rendering.
  const { t } = useTranslation("common");
  return (
    <div className="flex flex-col gap-7">
      {hubSections().map((section) => (
        <section key={section.id} aria-labelledby={`hub-${section.id}`}>
          <Heading className="px-1" id={`hub-${section.id}`}>
            {t(`hub.sections.${section.id}`)}
          </Heading>
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {section.tiles.map((tile) => {
              const Card = cards?.[tile.id];
              return Card ? (
                <li key={tile.id} className="col-span-full">
                  <Card />
                </li>
              ) : (
                <li key={tile.id}>
                  <PageTile tile={tile} />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function IconBubble({ tile, className }: { tile: HubTile; className?: string }) {
  const Icon = tile.icon;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-2xl border-2 border-ink text-[#17122b]",
        tile.tint,
        className,
      )}
    >
      <Icon aria-hidden className="size-[22px]" />
    </span>
  );
}

function PageTile({ tile }: { tile: HubTile }) {
  const count = useBadge(tile.badge);
  const { t } = useTranslation(HUB_NAMESPACES, { useSuspense: false });
  return (
    // Drawn by hand: a tile of the hub, two or more beside each other.
    <Link
      to={tile.to}
      className="pressable sticker flex h-[4.25rem] items-center gap-2.5 rounded-card bg-surface px-3"
    >
      <span className="relative">
        <IconBubble tile={tile} className="size-11" />
        <CountBadge count={count} className="absolute -top-1.5 -right-1.5" />
      </span>
      <span className="min-w-0 flex-1">
        <FitText
          as="span"
          wraps
          smallest={11}
          className="text-[15px] leading-tight font-black [word-break:auto-phrase]"
        >
          {t(tile.label)}
        </FitText>
      </span>
    </Link>
  );
}
