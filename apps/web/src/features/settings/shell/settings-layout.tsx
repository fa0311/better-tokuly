import { Outlet, useRouterState } from "@tanstack/react-router";
import { SETTINGS_GROUPS, type SettingsGroupId } from "@tokuly/core/navigation";
import { LegalLinks } from "#/features/legal";
import { useTranslation } from "#/lib/use-translation";
import { rowAt } from "#/seams/settings";
import { IdentityCard, SettingsNav, SignOutButton } from "./settings-nav";

/**
 * Frame of every settings route. Wide screens get two panes: the section
 * list stays on the left while the open section scrolls on the right. On
 * phones only the route itself is shown (the list is the `/settings` page).
 */
export function SettingsLayout() {
  const { t } = useTranslation("settings");
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // `/settings` itself shows the first page on wide screens.
  const row = rowAt(pathname);
  const groupInPath = /^\/settings\/group\/([^/]+)/.exec(pathname)?.[1];
  const activeGroup = (row?.group ??
    SETTINGS_GROUPS.find((group) => group.id === groupInPath)?.id ??
    (pathname.replace(/\/$/, "") === "/settings" ? "account" : undefined)) as
    | SettingsGroupId
    | undefined;
  const activeRow =
    row?.id ?? (pathname.replace(/\/$/, "") === "/settings" ? "profile" : undefined);

  return (
    <div className="flex h-full">
      <aside className="hidden h-full w-80 shrink-0 flex-col border-r-2 border-line lg:flex">
        <div className="flex h-16 shrink-0 items-center border-b-2 border-line px-5">
          <p className="text-xl font-black">{t("title")}</p>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
          <IdentityCard />
          <SettingsNav activeGroup={activeGroup} activeRow={activeRow} />
          <div className="flex-1" />
          <SignOutButton />
          <LegalLinks className="mt-1 flex-col items-center" />
        </div>
      </aside>
      <div className="h-full min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
