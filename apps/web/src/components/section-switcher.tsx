import { Link, useRouterState } from "@tanstack/react-router";
import {
  currentSubPage,
  parentLabel,
  type SectionParent,
  SUB_PAGES,
  subPagesOf,
} from "@tokuly/core/navigation";
import { useLayoutEffect, useRef } from "react";
import { centreInRail } from "#/components/ui/scroller";
import { cn } from "#/lib/cn";
import { namespacesOf } from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { useViewer } from "#/lib/viewer";

const NAMESPACES = namespacesOf(
  Object.values(SUB_PAGES).flatMap((pages) => (pages ?? []).map((page) => page.label)),
);

/**
 * The row of sub-pages of a primary item or a hub entry (`SUB_PAGES` of
 * `@tokuly/core/navigation`), at the top of each of them: one frame, one look,

 * labels always shown (the names alone: the row stays short), scrolling sideways when they do not fit. The sub-page
 * on screen is marked and brought into view.
 *
 * `onMedia`: drawn over a dark stage (the shorts feed); `onMap`: over the map,
 * as the rest of its chrome.
 */
export function SectionSwitcher({
  parent,
  onMedia = false,
  onMap = false,
  className,
}: {
  parent: SectionParent;
  onMedia?: boolean;
  onMap?: boolean;
  className?: string;
}) {
  const { t } = useTranslation(["common", ...NAMESPACES], { useSuspense: false });
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const pages = subPagesOf(parent, useViewer());
  const current = currentSubPage(parent, pathname);
  // On phones the row scrolls: the sub-page on screen is brought into view, again once the
  // names have arrived and the pills have their widths.
  const rail = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    centreInRail(rail.current?.querySelector('[aria-current="page"]'));
  });
  if (pages.length < 2) return null;
  return (
    <nav
      ref={rail}
      aria-label={t("common:nav.sections", { name: t(parentLabel(parent)) })}
      data-testid={`section-switcher-${parent}`}
      className={cn(
        "scrollbar-none flex max-w-full gap-1 overflow-x-auto rounded-full p-1",
        onMedia
          ? "pointer-events-auto bg-black/55 backdrop-blur-sm"
          : onMap
            ? "glass sticker-sm pointer-events-auto w-fit"
            : "bg-surface-2",
        className,
      )}
    >
      {pages.map((page) => {
        const active = page.id === current?.id;
        return (
          <Link
            key={page.id}
            to={page.path}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold whitespace-nowrap transition-colors",
              onMedia
                ? active
                  ? "bg-white text-black"
                  : "text-white/85 hover:text-white"
                : active
                  ? "sticker-sm bg-surface text-ink"
                  : "text-ink-soft hover:text-ink",
            )}
          >
            {t(page.label)}
          </Link>
        );
      })}
    </nav>
  );
}
