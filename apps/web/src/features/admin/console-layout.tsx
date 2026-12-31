import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { CurrentLink } from "#/components/ui/current-link";
import { EmptyState } from "#/components/ui/page";
import { Scroller, useOpenInRail, useRailEdges } from "#/components/ui/scroller";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { ADMIN_NAMESPACES, ADMIN_SECTIONS } from "#/seams/admin";
import { type StaffAccess, type StaffLevel, useStaffAccess } from "./roles";
import { ConsolePage } from "./ui/console-page";

/**
 * The frame of the staff console: a side navigation on wide screens (a
 * horizontal scroller otherwise) around the section pages. Accounts without a
 * staff role get a friendly dead end; the API refuses them anyway.
 */
export function ConsoleLayout() {
  const access = useStaffAccess();
  if (!access.staff) return <NotForYou />;
  return (
    <div className="flex h-full flex-col xl:flex-row">
      <ConsoleNav access={access} />
      <div className="relative min-h-0 min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}

function ConsoleNav({ access }: { access: StaffAccess }) {
  const { t } = useTranslation("admin");
  const { t: name } = useTranslation(ADMIN_NAMESPACES, { useSuspense: false });
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const rail = useRef<HTMLUListElement>(null);
  const sections = ADMIN_SECTIONS.filter((item) => access[item.needs]);
  const isActive = (to: string) =>
    to === "/admin"
      ? pathname === "/admin" || pathname === "/admin/"
      : pathname === to || pathname.startsWith(`${to}/`);

  useOpenInRail(rail, '[aria-current="page"]', sections.find((item) => isActive(item.to))?.to);
  useRailEdges(rail, sections.map((item) => item.to).join());

  return (
    <nav
      aria-label={t("title")}
      className="z-10 shrink-0 border-b-2 border-line bg-surface xl:flex xl:w-52 xl:flex-col xl:border-r-2 xl:border-b-0"
    >
      <div className="hidden items-center gap-2 px-4 pt-5 pb-3 xl:flex">
        <span className="grid size-9 place-items-center rounded-xl border-2 border-ink bg-coral text-[#17122b]">
          <ShieldCheck className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-black">{t("title")}</span>
          <span className="block truncate text-xs font-bold text-ink-faint">
            {t(
              access.admin
                ? "enums.role.admin"
                : access.moderator
                  ? "enums.role.moderator"
                  : "enums.role.staff",
            )}
          </span>
        </span>
      </div>
      <ul
        ref={rail}
        className="scrollbar-none rail-fade flex gap-1 overflow-x-auto px-3 py-2 xl:min-h-0 xl:flex-1 xl:flex-col xl:overflow-y-auto xl:px-2 xl:py-1"
      >
        {sections.map((item) => {
          const active = isActive(item.to);
          const Icon = item.icon;
          return (
            <li key={item.to} className="shrink-0">
              <CurrentLink
                to={item.to}
                current={active}
                className={cn(
                  "flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-bold whitespace-nowrap transition-colors xl:rounded-xl xl:px-3",
                  active
                    ? "bg-brand text-on-brand"
                    : "text-ink-soft hover:bg-surface-2 hover:text-ink",
                )}
              >
                <Icon className="size-[18px] shrink-0" />
                {name(item.label)}
              </CurrentLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** What a signed-in account without a staff role finds at `/admin`. */
function NotForYou() {
  const { t } = useTranslation("admin");
  return (
    <Scroller className="grid place-items-center pb-24">
      <EmptyState
        emoji="🙅"
        title={t("gate.title")}
        body={t("gate.body")}
        action={
          <Link
            to="/map"
            className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
          >
            {t("gate.back")}
          </Link>
        }
      />
    </Scroller>
  );
}

/**
 * Wraps a section that needs more than "any staff role". Someone who reaches
 * it by URL without the role is told who can open it instead of watching every
 * request fail.
 */
export function RequireAccess({ level, children }: { level: StaffLevel; children: ReactNode }) {
  const { t } = useTranslation("admin");
  const access = useStaffAccess();
  if (access[level]) return children;
  return (
    <ConsolePage title={t("title")}>
      <EmptyState
        emoji="🔐"
        title={t(level === "admin" ? "gate.adminOnlyTitle" : "gate.moderatorOnlyTitle")}
        body={t("gate.roleBody")}
      />
    </ConsolePage>
  );
}
