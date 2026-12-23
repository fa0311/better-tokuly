import { useNavigate } from "@tanstack/react-router";
import { HEADER_MENUS } from "@tokuly/core/navigation";
import { ChevronDown, Library } from "lucide-react";
import type { ReactNode } from "react";
import { NavIcon } from "#/components/nav-icon";
import { Menu } from "#/components/ui/menu";
import { Page } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { CreateMediaMenu } from "./create-media-menu";

/**
 * The frame of みる's sub-pages (動画, ライブ, ニュース; ショート draws the same
 * switcher over its stage): the title みる, the section switcher, and the same
 * two header controls — posting or going live, and the library.
 */
export function WatchPage({
  actions,
  children,
}: {
  /** Controls of this sub-page alone, before the shared ones. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useTranslation("common");
  return (
    <Page
      wide
      section="watch"
      title={t("nav.watch")}
      actions={
        <div className="flex items-center gap-1">
          {actions}
          <LibraryMenu />
          <CreateMediaMenu />
        </div>
      }
    >
      {children}
    </Page>
  );
}

/** What the person keeps of みる (subscriptions, playlists, history): one labelled menu. */
export function LibraryMenu() {
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  return (
    <Menu
      title={t("nav.library")}
      trigger={
        <button
          type="button"
          className="pressable sticker-sm inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-surface px-2.5 text-sm font-bold"
        >
          <Library aria-hidden className="size-4" />
          <span className="max-[389px]:sr-only">{t("nav.library")}</span>
          <ChevronDown aria-hidden className="size-3.5 text-ink-soft" />
        </button>
      }
      actions={(HEADER_MENUS.watch ?? []).map((page) => ({
        label: t(page.label),
        icon: <NavIcon name={page.icon} />,
        onSelect: () => void navigate({ to: page.path }),
      }))}
    />
  );
}
