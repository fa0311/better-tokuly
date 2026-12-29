import { useRouterState } from "@tanstack/react-router";
import {
  currentSubPage,
  parentLabel,
  type SectionParent,
  SUB_PAGES,
  subPagesOf,
} from "@tokuly/core/navigation";
import { useRef } from "react";
import { CurrentLink } from "#/components/ui/current-link";
import { useOpenInRail, useRailEdges } from "#/components/ui/scroller";
import { cn } from "#/lib/cn";
import { namespacesOf } from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { useViewer } from "#/lib/viewer";

const NAMESPACES = namespacesOf(
  Object.values(SUB_PAGES).flatMap((pages) => (pages ?? []).map((page) => page.label)),
);

/**
 * The sub-pages of a primary item or a hub entry (`SUB_PAGES` of `@tokuly/core/navigation`), at the
 * top of each of them: their names alone in one row, the one on screen inked with a bar under it.
 * It has no tray and no pills, so it is never taken for the `Tabs` of the page or for its chips
 * (`docs/develop/ui.md`, "Navigation"). What does not fit scrolls sideways, the open name in view,
 * and its edges fade where there are more.
 *
 * `onMedia`: drawn over a dark stage (the shorts feed); `onMap`: over the map. Both give it a ground.
 */
export function SectionSwitcher({
  parent,
  path,
  onMedia = false,
  onMap = false,
  className,
}: {
  parent: SectionParent;
  /** The page on screen, where one address holds two of them (the map and its あしあと). */
  path?: string;
  onMedia?: boolean;
  onMap?: boolean;
  className?: string;
}) {
  const { t } = useTranslation(["common", ...NAMESPACES], { useSuspense: false });
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const pages = subPagesOf(parent, useViewer());
  const current = currentSubPage(parent, path ?? pathname);
  // On phones the row scrolls: the sub-page on screen is in view.
  const rail = useRef<HTMLDivElement>(null);
  useOpenInRail(rail, '[aria-current="page"]', current?.id);
  useRailEdges(rail, pages.map((page) => page.id).join());
  if (pages.length < 2) return null;
  return (
    <nav
      aria-label={t("common:nav.sections", { name: t(parentLabel(parent)) })}
      data-testid={`section-switcher-${parent}`}
      className={cn(
        onMedia
          ? "pointer-events-auto max-w-full overflow-hidden rounded-full bg-black/55 backdrop-blur-sm"
          : onMap
            ? "glass sticker-sm pointer-events-auto w-fit max-w-full overflow-hidden rounded-full"
            : // The first name starts where the page's text does.
              "-mx-2.5",
        className,
      )}
    >
      {/* The names fade, not the ground they stand on. */}
      <div
        ref={rail}
        className={cn(
          "scrollbar-none rail-fade flex overflow-x-auto",
          (onMedia || onMap) && "px-2",
        )}
      >
        {pages.map((page) => {
          const active = page.id === current?.id;
          return (
            <CurrentLink
              key={page.id}
              to={page.path}
              current={active}
              className={cn(
                "relative flex h-11 shrink-0 items-center px-2.5 text-sm font-bold whitespace-nowrap transition-colors outline-none",
                "rounded-xl focus-visible:ring-[3px] focus-visible:ring-brand/40 focus-visible:ring-inset",
                "after:absolute after:inset-x-2.5 after:bottom-0 after:h-1 after:rounded-full",
                onMedia
                  ? active
                    ? "text-white after:bg-white"
                    : "text-white/80 hover:text-white"
                  : active
                    ? "text-ink after:bg-brand"
                    : "text-ink-soft hover:text-ink",
              )}
            >
              {t(page.label)}
            </CurrentLink>
          );
        })}
      </div>
    </nav>
  );
}
