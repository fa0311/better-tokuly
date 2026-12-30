import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { PRIMARY_ITEMS } from "@tokuly/core/navigation";
import {
  Bell,
  Clapperboard,
  Columns3,
  type LucideIcon,
  MapPinned,
  MessageCircle,
  Search,
  StickyNote,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { Avatar } from "#/components/ui/avatar";
import { CountBadge } from "#/components/ui/badge";
import { LogoMark } from "#/components/ui/logo";
import { CreateButton, CreateHost } from "#/features/create";
import { useDeckOffered } from "#/features/deck";
import { openQuickSearch } from "#/features/search";
import { cn } from "#/lib/cn";
import { useEmbedded } from "#/lib/embedded";
import { OfPage } from "#/lib/overlay-history";
import { usePreloadWhenIdle } from "#/lib/preload-when-idle";
import { type PrimaryNav, primaryNavOf } from "#/lib/primary-nav";
import { useTranslation } from "#/lib/use-translation";
import { useBadge } from "#/stores/badges";
import { useMe } from "#/stores/session";
import { useTabBarHidden } from "#/stores/shell";

type Icon = ComponentType<{ className?: string }>;

/**
 * The primary items: one tap away on every screen, the same five in both apps
 * (`PRIMARY_ITEMS` of `@tokuly/core/navigation`); the last, じぶん, is the hub
 * and shows the person's own picture. Everything else is a sub-page of one of
 * them or an entry of the hub, and the quick search finds it by name.
 *
 * Which of these a page belongs to is declared by its feature
 * (`src/features/<area>/nav.ts`, see `#/seams/nav`).
 */
/** The icons of the primary items (`PRIMARY_ITEMS[].icon`), here so the frame carries only these. */
const ICONS = {
  map: MapPinned,
  chat: MessageCircle,
  notes: StickyNote,
  watch: Clapperboard,
} satisfies Record<string, LucideIcon>;

const PRIMARY: {
  id: PrimaryNav;
  to: "/map" | "/chat" | "/notes" | "/watch";
  icon: Icon;
  badge?: string;
}[] = PRIMARY_ITEMS.filter((item) => item.id !== "me").map((item) => ({
  id: item.id,
  to: item.path as "/map" | "/chat" | "/notes" | "/watch",
  icon: ICONS[item.id as keyof typeof ICONS],
  badge: item.badge,
}));

const HUB_ITEM = PRIMARY_ITEMS.find((item) => item.id === "me");

/**
 * Loaded ahead, in this order: what opens without a connection (`sw/app-shell.ts`: the first tabs,
 * a conversation and the notices), then the other tabs.
 */
const AHEAD_PATHS = [
  ...new Set([
    "/map",
    "/chat",
    "/chat/_",
    "/notes",
    "/notifications",
    ...PRIMARY.map(({ to }) => to),
  ]),
];
/** The map's code is about 1 MB: fetched ahead only where data is likely free. */
const HEAVY_PATHS = ["/map"];

/**
 * The signed-in frame: a rail on wide screens, a floating tab bar on phones.
 * Pages render edge to edge inside it; the map page fills the whole viewport
 * and the chrome floats above it. The create button is part of it, in one spot
 * on every page (`features/create`).
 *
 * A page that needs the phone's whole height (a conversation, a full-screen
 * player) calls `useHideTabBar()` from `#/stores/shell`.
 *
 * Inside the app's web screen there is no rail and no tab bar (`EmbeddedShell`).
 */
export function AppShell({ children }: { children: ReactNode }) {
  return useEmbedded() ? <EmbeddedShell>{children}</EmbeddedShell> : <Shell>{children}</Shell>;
}

/**
 * The frame inside the app's web screen (`#/lib/embedded`): the page alone. The app has the
 * header and the tabs, and a tab of the web's would lead the web view away from the page the
 * person opened.
 */
function EmbeddedShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg">
      <main className="relative min-w-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const current = useRouterState({ select: (state) => primaryNavOf(state.location.pathname) });
  // The tabs are a tap away: their code is there before the first tap.
  usePreloadWhenIdle(AHEAD_PATHS, HEAVY_PATHS);
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg">
      <Rail current={current} />
      <main className="relative min-w-0 flex-1 overflow-hidden">{children}</main>
      <TabBar current={current} />
      {/* What it opens belongs to no page. */}
      <OfPage value={false}>
        <CreateHost />
      </OfPage>
    </div>
  );
}

function Rail({ current }: { current: PrimaryNav }) {
  const { t } = useTranslation("common");
  const me = useMe();
  const navigate = useNavigate();
  const deck = useDeckOffered();
  return (
    <nav
      aria-label="main"
      className="z-30 hidden w-[76px] shrink-0 flex-col items-center gap-1.5 overflow-y-auto border-r-2 border-line bg-surface py-4 md:flex"
    >
      {/* Not a link: the router would mark it as the current page on the map, next to the map item. */}
      <button
        type="button"
        className="mb-3 shrink-0"
        aria-label="Tokuly"
        onClick={() => void navigate({ to: "/map" })}
      >
        <LogoMark className="size-11" />
      </button>
      <CreateButton className="sticker-sm mb-1.5 rounded-2xl" />
      {PRIMARY.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          aria-current={current === item.id ? "page" : undefined}
          className={railItem(current === item.id)}
        >
          <RailIcon icon={item.icon} active={current === item.id} badge={item.badge} />
          {t(`nav.${item.id}`)}
        </Link>
      ))}
      {/* Search opens over the page that is showing; the result page has the field itself. */}
      <button
        type="button"
        onClick={() => openQuickSearch()}
        aria-current={current === "search" ? "page" : undefined}
        className={railItem(current === "search")}
      >
        <RailIcon icon={Search} active={current === "search"} />
        {t("nav.search")}
      </button>
      <Link
        to="/notifications"
        aria-current={current === "notifications" ? "page" : undefined}
        className={railItem(current === "notifications")}
      >
        <RailIcon icon={Bell} active={current === "notifications"} badge="notifications" />
        {t("nav.notifications")}
      </Link>
      {/* Turned on in the settings, for screens wide enough for it (`features/deck`). */}
      {deck && (
        <Link
          to="/deck"
          aria-current={current === "deck" ? "page" : undefined}
          className={railItem(current === "deck")}
        >
          <RailIcon icon={Columns3} active={current === "deck"} />
          {t("nav.deck")}
        </Link>
      )}
      <div className="min-h-2 flex-1" />
      {me?.user && (
        <Link
          to="/me"
          aria-current={current === "me" ? "page" : undefined}
          className={railItem(current === "me")}
        >
          <span
            className={cn(
              "pressable shrink-0 rounded-2xl",
              current === "me" && "ring-[3px] ring-brand ring-offset-2 ring-offset-surface",
            )}
          >
            <Avatar user={me.user} size="sm" outlined />
          </span>
          {t("nav.me")}
        </Link>
      )}
    </nav>
  );
}

const railItem = (active: boolean) =>
  cn(
    "group flex w-16 shrink-0 flex-col items-center gap-1 rounded-2xl py-1.5 text-[10px] font-bold transition-colors",
    active ? "text-brand" : "text-ink-soft hover:bg-surface-2 hover:text-ink",
  );

function RailIcon({ icon: Icon, active, badge }: { icon: Icon; active: boolean; badge?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-10 place-items-center rounded-2xl transition-all",
        active && "sticker-sm bg-brand text-on-brand",
      )}
    >
      <Icon className="size-[22px]" />
      <NavBadge badge={badge} />
    </span>
  );
}

function TabBar({ current }: { current: PrimaryNav }) {
  const { t } = useTranslation("common");
  const me = useMe();
  const hidden = useTabBarHidden();
  if (hidden) return null;
  // Whatever is not one of the four tabs was opened from the hub: its slot stays lit.
  const onHub = !PRIMARY.some((item) => item.id === current);
  return (
    <nav
      aria-label="main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center gap-2 px-3 pb-safe max-[359px]:px-1.5 md:hidden typing:hidden"
    >
      <div className="glass sticker pointer-events-auto flex items-center gap-1 rounded-full p-1.5">
        {PRIMARY.map((item) => {
          const active = current === item.id;
          return (
            <Link
              key={item.id}
              to={item.to}
              aria-label={t(`nav.${item.id}`)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative grid size-12 place-items-center max-[359px]:size-11 rounded-full transition-all",
                active ? "bg-brand text-on-brand" : "text-ink-soft",
              )}
            >
              <item.icon className="size-6" />
              <NavBadge badge={item.badge} />
            </Link>
          );
        })}
        {me?.user && (
          <Link
            to="/me"
            aria-label={t("nav.me")}
            aria-current={onHub ? "page" : undefined}
            className={cn(
              "relative grid size-12 place-items-center max-[359px]:size-11 rounded-full transition-all",
              onHub && "bg-brand",
            )}
          >
            <Avatar user={me.user} size="sm" outlined />
            {/* The notifications', which have no item of their own on a phone. */}
            <NavBadge badge={HUB_ITEM?.badge} />
          </Link>
        )}
      </div>
      <CreateButton className="sticker pointer-events-auto my-auto rounded-full" />
    </nav>
  );
}

/** The unread counter pinned to the corner of a navigation icon. */
function NavBadge({ badge }: { badge?: string }) {
  return <CountBadge count={useBadge(badge)} className="absolute -top-1 -right-1" />;
}
