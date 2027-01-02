import { Link, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { PRIMARY_ITEMS, type SectionParent } from "@tokuly/core/navigation";
import { ChevronLeft } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { SectionSwitcher } from "#/components/section-switcher";
import { FitText } from "#/components/ui/fit-text";
import { takesFocus } from "#/components/ui/focus-place";
import { OfflineLine } from "#/components/ui/offline-line";
import { PlainButton, type PlainButtonProps } from "#/components/ui/plain-button";
import { Scroller, useStickyHead } from "#/components/ui/scroller";
import { backFallback } from "#/lib/back-path";
import { cn } from "#/lib/cn";
import { tellApp, useEmbedded } from "#/lib/embedded";
import { isRailOnly } from "#/lib/primary-nav";
import { useSticksToTop } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";

/**
 * Where the header's "back" goes: a route, or `{ fallback }` for a page that
 * is opened from many places: it returns to wherever the person came from,
 * and to `fallback` when the page was opened directly (a shared link, a
 * reload). A route may carry the filters to return to (`search`), and leaves
 * by a document load where the page has headers of its own (`reloadDocument`).
 */
export type BackTarget =
  string | { fallback: string } | { to: string; search?: object; reloadDocument?: boolean };

/**
 * Where "back" goes by default, from the route being shown: every page below
 * a top-level destination leads back, the tab pages themselves do not. A page that only the rail of
 * wide screens has an item for leads back on a phone (`PageHeader`).
 */
export function useDefaultBack(): BackTarget | undefined {
  const router = useRouter();
  const match = useRouterState({ select: (state) => state.matches.at(-1) });
  if (!match?.routeId.startsWith("/_app/")) return undefined;
  const fallback = backFallback(
    match.fullPath,
    match.params as Record<string, string>,
    (pattern) => pattern in router.routesByPath,
  );
  return fallback === undefined ? undefined : { fallback };
}

/**
 * The address of the page that is drawn. Where somebody goes, the router names the next page at once and draws it
 * once it has loaded: until then the one being left goes by its own address, and keeps the way back it has.
 */
export const useDrawnPath = (): string =>
  useRouterState({ select: (state) => state.matches.at(-1)?.pathname ?? "" });

/** The widest a page's column gets; the header's bar lines up with it. */
export type PageWidth = "narrow" | "medium" | "wide" | "full";

const WIDTH: Record<PageWidth, string> = {
  narrow: "max-w-2xl",
  medium: "max-w-5xl",
  wide: "max-w-6xl",
  full: "",
};

/**
 * The column of a section's pages: one for all of them, so that the title, its controls and the
 * switcher stand still from page to page. `wide` unless it is said here.
 */
const SECTION_WIDTH: Partial<Record<SectionParent, PageWidth>> = {
  notes: "medium",
  friends: "narrow",
};

/** How wide a page's column is: its section's, or its own when it is a page of none. */
export const pageWidth = (section: SectionParent | undefined, own: PageWidth): PageWidth =>
  section ? (SECTION_WIDTH[section] ?? "wide") : own;

/**
 * What is read in one column on a page whose section is wider: it starts where the title does,
 * as wide as the timeline beside its second column.
 */
export function OneColumn({ children }: { children: ReactNode }) {
  return <div className="fills-down max-w-[41.5rem]">{children}</div>;
}

/**
 * Standard scrolling page inside the app shell: a sticky `PageHeader` and a
 * centered column, in the page's `Scroller`. Use for every non-map screen so
 * they line up. The header has a way back unless the page is a top-level
 * destination; `back` says where it goes when that is not the page before it.
 */
export function Page({
  title,
  back,
  actions,
  children,
  wide,
  width: own = wide ? "wide" : "narrow",
  section,
  oneColumn = false,
}: {
  title: ReactNode;
  back?: BackTarget;
  actions?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  /** The column's width, when it is neither the narrow one nor `wide` (a staff page takes it all). */
  width?: PageWidth;
  /**
   * The primary item or hub entry whose sub-pages this page switches between, under the title. The
   * page is as wide as the others of the section, whatever it says itself.
   */
  section?: SectionParent;
  /** A page of a wider section that is read in one column (`OneColumn`). */
  oneColumn?: boolean;
}) {
  const width = pageWidth(section, own);
  return (
    <Scroller>
      <PageHeader title={title} back={back} actions={actions} section={section} width={width} />
      <PageBody width={width}>{oneColumn ? <OneColumn>{children}</OneColumn> : children}</PageBody>
    </Scroller>
  );
}

/**
 * The column under a `PageHeader`, with room below the last control on phones: the tab bar, and
 * a toast that may sit above it. It fills from the top down (`Held`).
 */
export function PageBody({
  width = "narrow",
  className,
  children,
}: {
  width?: PageWidth;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("fills-down mx-auto px-4 pt-4 pb-44 md:pb-10", WIDTH[width], className)}>
      {children}
    </div>
  );
}

/**
 * The bar at the top of every page: the way back, the title, the page's
 * actions, and under them the rows that switch what the page shows (the
 * section's sub-pages, a tab rail, a toolbar). One height, one place for the
 * way back and one size of title on every screen: a screen never writes a
 * header of its own (`lint/no-hand-rolled-header.grit`).
 *
 * In a `Scroller` it sticks to the top; a screen that fills the height and
 * scrolls inside itself (`FillPage`) holds it in place instead. Either way it says
 * where it ends, and toasts hang under it.
 *
 * Inside the app's web screen (`#/lib/embedded`) the app's own header has the
 * way back and the name, so neither is drawn here: the app is told the name.
 */
export function PageHeader({
  title,
  heading,
  back,
  beside = false,
  start,
  actions,
  section,
  children,
  width: own = "narrow",
  sticky = true,
  className,
}: {
  /** The page's name: its `h1`. */
  title?: ReactNode;
  /**
   * What stands in the title's place when it is more than a name (a conversation's face and state).
   * The title has the offline line under it; a heading gives it a place of its own (`OfflineInstead`).
   */
  heading?: ReactNode;
  /** Where back goes (the route's own way back when left out); `false` on a page that has none. */
  back?: BackTarget | false;
  /** The page it leads back to is on screen beside this one on wide screens (chat's list): back shows on phones only. */
  beside?: boolean;
  /** What stands in the way back's place (a room's minimise): a `HeaderButton`. */
  start?: ReactNode;
  actions?: ReactNode;
  /** The primary item or hub entry whose sub-pages this page switches between, under the bar. */
  section?: SectionParent;
  /** More rows under the bar, each lined up with it: a tab rail, a toolbar. */
  children?: ReactNode;
  width?: PageWidth;
  sticky?: boolean;
  className?: string;
}) {
  const width = pageWidth(section, own);
  const defaultBack = useDefaultBack();
  const path = useDrawnPath();
  // The rail beside it is the way to it and away from it; a phone's bar has no item for it.
  const onRail = section === "notifications" || isRailOnly(path);
  const backTarget =
    back === false ? undefined : (back ?? (section ? sectionBack(section) : defaultBack));
  const leading = start ?? (backTarget !== undefined && <BackButton to={backTarget} />);
  const embedded = useEmbedded();
  const name = useRef<HTMLHeadingElement>(null);
  const tightBar = useTightBar();
  const stuck = useStickyHead();
  const held = useSticksToTop();
  const told = useRef<string>(undefined);
  // Inside the app the app's header names the page: it is told the name as it reads here,
  // whatever the title is made of, each time it changes.
  useEffect(() => {
    if (!embedded) return;
    const text = heading === undefined ? (name.current?.textContent ?? "").trim() : "";
    if (text === told.current) return;
    told.current = text;
    tellApp({ type: "title", title: text });
  });
  if (embedded) {
    // The app's header has the way back and the name; what is left of the bar is what only the
    // page has: its actions, a heading that is more than a name, and the rows under it.
    const bar = Boolean(start || heading || actions);
    const rows = Boolean(section || children);
    return (
      <header
        ref={sticky ? stuck : held}
        data-page-header=""
        className={cn(
          "z-20 shrink-0",
          (bar || rows) && "glass border-b-2 border-line",
          sticky && "sticky top-0",
          className,
        )}
      >
        {heading === undefined && (
          <h1 ref={name} className="sr-only">
            {title}
          </h1>
        )}
        {bar && (
          <div className={cn("mx-auto flex min-h-14 items-center gap-3 px-4", WIDTH[width])}>
            {start && <div className="-ms-2 flex shrink-0">{start}</div>}
            {heading ?? <div className="min-w-0 flex-1" />}
            {actions}
          </div>
        )}
        {rows && (
          <div className={cn(!bar && !section && "pt-2.5")}>
            {section && <SectionRow width={width} parent={section} />}
            {children}
          </div>
        )}
      </header>
    );
  }
  return (
    <header
      ref={sticky ? stuck : held}
      data-page-header=""
      className={cn(
        "glass z-20 shrink-0 border-b-2 border-line",
        sticky && "sticky top-0",
        className,
      )}
    >
      <div
        ref={tightBar}
        className={cn("group/bar mx-auto flex h-16 items-center gap-3 px-4", WIDTH[width])}
      >
        {leading && (
          <div className={cn("-ms-2 flex shrink-0", (beside || onRail) && "md:hidden")}>
            {leading}
          </div>
        )}
        {heading ?? (
          <div className="relative flex min-w-0 flex-1 items-center self-stretch">
            <BarTitle>{title}</BarTitle>
            <OfflineLine className="absolute inset-x-0 bottom-0.5" />
          </div>
        )}
        {actions}
      </div>
      {section && <SectionRow width={width} parent={section} />}
      {children}
    </header>
  );
}

/** The smallest a page's name is written in its bar. */
const SMALLEST_TITLE = 15;

/**
 * Who gives way in a page's bar, as in the app's header: the title is written smaller first (`BarTitle`), then the
 * bar is tight, and the buttons that give their words (`givesWords`) are their icons. A word of the title is never
 * broken for a button.
 */
function useTightBar() {
  const bar = useRef<HTMLDivElement>(null);
  const measure = useCallback(() => {
    const title = bar.current?.querySelector("h1");
    if (!bar.current || !title) return;
    const { style } = title;
    const { width, maxWidth, fontSize, wordBreak } = style;
    delete bar.current.dataset.tight;
    const room = title.getBoundingClientRect().width;
    // Japanese may break anywhere: here a word is what stands between two spaces.
    Object.assign(style, {
      flex: "none",
      width: "min-content",
      maxWidth: "none",
      fontSize: `${SMALLEST_TITLE}px`,
      wordBreak: "keep-all",
    });
    const longestWord = title.getBoundingClientRect().width;
    Object.assign(style, { flex: "", width, maxWidth, fontSize, wordBreak });
    if (longestWord > room) bar.current.dataset.tight = "";
  }, []);
  const [title, setTitle] = useState<Element | null>(null);
  // The title and the buttons may be others each time the page is drawn.
  useLayoutEffect(() => {
    setTitle(bar.current?.querySelector("h1") ?? null);
    measure();
  });
  useLayoutEffect(() => {
    if (!bar.current || !title) return;
    const resized = new ResizeObserver(measure);
    resized.observe(bar.current);
    resized.observe(title);
    void document.fonts?.ready.then(measure);
    return () => resized.disconnect();
  }, [title, measure]);
  return bar;
}

/**
 * The name of a page in its bar. One that is longer than the room the page's controls leave is written
 * smaller, as the app's header does; only one that is too long for that too takes two lines, and the bar
 * keeps its height either way.
 */
export function BarTitle({ children }: { children: ReactNode }) {
  return (
    <FitText as="h1" smallest={SMALLEST_TITLE} className="flex-1 text-xl leading-tight font-black">
      {children}
    </FitText>
  );
}

/** The section's sub-pages, the open one's bar on the header's own edge. */
function SectionRow({ width, parent }: { width: PageWidth; parent: SectionParent }) {
  return (
    <div data-section-row="" className={cn("mx-auto px-4", WIDTH[width])}>
      <SectionSwitcher parent={parent} />
    </div>
  );
}

/** A row under the bar of a `PageHeader`, lined up with it. */
export function PageHeaderRow({
  width = "narrow",
  children,
}: {
  width?: PageWidth;
  children: ReactNode;
}) {
  // Under the section's names a row has the same air above it as below.
  return (
    <div className={cn("mx-auto px-4 pb-2.5 [[data-section-row]+&]:pt-2.5", WIDTH[width])}>
      {children}
    </div>
  );
}

/**
 * A screen that takes the whole height and scrolls inside itself (a
 * conversation, a room, a studio's panes): the same `PageHeader`, held at
 * the top, and the screen's own layout under it. The part that scrolls is a
 * `Scroller`.
 */
export function FillPage({
  children,
  className,
  ...header
}: Omit<Parameters<typeof PageHeader>[0], "sticky" | "children" | "className"> & {
  /** Rows under the bar (see `PageHeader`). */
  rows?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const { rows, ...bar } = header;
  return (
    <div className={cn("flex h-full flex-col bg-bg", className)}>
      <PageHeader {...bar} sticky={false}>
        {rows}
      </PageHeader>
      {children}
    </div>
  );
}

/**
 * The sub-pages of a primary item are side by side, with no way back; those of a hub entry lead back
 * to the hub, whichever of them is open. The notifications' bell is on many pages: back is the one
 * they were opened from.
 */
function sectionBack(section: SectionParent): BackTarget | undefined {
  if (PRIMARY_IDS.has(section)) return undefined;
  return section === "notifications" ? { fallback: "/me" } : "/me";
}

const PRIMARY_IDS = new Set<string>(PRIMARY_ITEMS.map((item) => item.id));

/**
 * What a `HeaderButton` stands on: a page's bar (`plain`; `soft` for an
 * action beside the title), a banner or a picture (`raised`), a dark stage
 * such as a player (`media`).
 */
export type HeaderTone = "plain" | "soft" | "raised" | "media";

const TONE: Record<HeaderTone, string> = {
  plain: "group-hover:bg-surface-2",
  soft: "text-ink-soft group-hover:bg-surface-2 group-hover:text-ink",
  raised: "bg-surface/80 backdrop-blur",
  media: "bg-black/55 text-white",
};

/**
 * A round icon control of a page's chrome (the way back, an action beside
 * the title, a menu's trigger): 44 px to the finger, a 36 px disc to the
 * eye. A link with `to`, a button otherwise; it passes its props on, so it
 * can open a `Menu`.
 */
export function HeaderButton({
  label,
  to,
  search,
  reloadDocument,
  tone = "plain",
  children,
  className,
  ...props
}: Omit<PlainButtonProps, "children" | "aria-label"> & {
  label: string;
  to?: string;
  search?: object;
  reloadDocument?: boolean;
  tone?: HeaderTone;
  /** The icon. */
  children: ReactNode;
}) {
  const disc = (
    <span className={cn("grid size-9 place-items-center rounded-full", TONE[tone])}>
      {children}
    </span>
  );
  const classes = cn("group grid size-11 shrink-0 place-items-center rounded-full", className);
  return to === undefined ? (
    <PlainButton title={label} {...props} aria-label={label} className={classes}>
      {disc}
    </PlainButton>
  ) : (
    <Link
      {...(props as object)}
      to={to}
      search={search as never}
      reloadDocument={reloadDocument}
      aria-label={label}
      title={label}
      className={classes}
    >
      {disc}
    </Link>
  );
}

/** A group of `HeaderButton`s at the end of a `PageHeader`, their discs lined up with the page's edge. */
export function HeaderActions({ children }: { children: ReactNode }) {
  return <div className="-me-2 flex shrink-0 items-center">{children}</div>;
}

/**
 * The way back (see `BackTarget`): the route's own when `to` is left out,
 * nothing on a top-level page. With `onBack` it is a step back inside an
 * overlay (a sheet's or a dialog's earlier step) and goes nowhere by itself.
 */
export function BackButton({
  to,
  onBack,
  tone,
  className,
}: {
  to?: BackTarget;
  onBack?(): void;
  tone?: HeaderTone;
  className?: string;
}) {
  const router = useRouter();
  const navigate = useNavigate();
  const { t } = useTranslation("common");
  const defaultBack = useDefaultBack();
  const target = to ?? defaultBack;
  const icon = <ChevronLeft className="size-6 rtl:scale-x-[-1]" />;
  if (onBack) {
    return (
      <HeaderButton label={t("actions.back")} tone={tone} className={className} onClick={onBack}>
        {icon}
      </HeaderButton>
    );
  }
  if (target === undefined) return null;
  if (typeof target === "string" || "to" in target) {
    const link: { to: string; search?: object; reloadDocument?: boolean } =
      typeof target === "string" ? { to: target } : target;
    return (
      <HeaderButton
        label={t("actions.back")}
        to={link.to}
        search={link.search}
        reloadDocument={link.reloadDocument}
        tone={tone}
        className={className}
      >
        {icon}
      </HeaderButton>
    );
  }
  return (
    <HeaderButton
      label={t("actions.back")}
      tone={tone}
      className={className}
      onClick={() =>
        router.history.canGoBack() ? router.history.back() : void navigate({ to: target.fallback })
      }
    >
      {icon}
    </HeaderButton>
  );
}

/**
 * The way back for a page without a header, whose first thing is a banner or
 * a player: laid over its top-left corner, where a `PageHeader` has it.
 * Nothing on a top-level page.
 */
export function FloatingBack({
  to,
  tone = "raised",
  className,
}: {
  to?: BackTarget;
  tone?: HeaderTone;
  className?: string;
}) {
  const back = useDefaultBack();
  // Inside the app the app's header has the way back.
  const embedded = useEmbedded();
  if (embedded || (to ?? back) === undefined) return null;
  return (
    <div className={cn("absolute top-2.5 start-2 z-10", className)}>
      <BackButton to={to ?? back} tone={tone} />
    </div>
  );
}

/**
 * The way back as a row of its own, for a page whose first thing is a player
 * that nothing may cover: where a `PageHeader` has it. The offline line has the rest of the row.
 */
export function BackRow() {
  const back = useDefaultBack();
  const embedded = useEmbedded();
  if (embedded || back === undefined) return null;
  return (
    <div className="flex items-center gap-1 px-2 pt-2.5">
      <BackButton to={back} />
      <OfflineLine />
    </div>
  );
}

/** Friendly placeholder for lists with nothing in them. `compact`: one list among others on a page, or in a sheet. */
export function EmptyState({
  emoji,
  title,
  body,
  action,
  compact,
}: {
  emoji: string;
  title: string;
  body?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  if (compact)
    return (
      // Drawn by hand: the small empty state itself.
      <div
        ref={takesFocus}
        className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 py-3"
      >
        <span className="text-3xl" aria-hidden>
          {emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black">{title}</p>
          {body && <p className="text-xs leading-relaxed text-ink-soft">{body}</p>}
          {action && <div className="mt-1.5">{action}</div>}
        </div>
      </div>
    );
  return (
    <div ref={takesFocus} className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <div className="animate-float text-6xl">{emoji}</div>
      <p className="mt-2 text-lg font-black">{title}</p>
      {body && <p className="max-w-xs text-sm leading-relaxed text-ink-soft">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/**
 * Grey shimmer block shown while content loads. Given `children` (the words that will stand
 * there, or ones as long), it takes exactly their room at any width instead of a guessed height.
 */
export function Skeleton({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={cn("animate-pulse rounded-2xl bg-surface-3", className)}>
      {children !== undefined && <span className="invisible">{children}</span>}
    </div>
  );
}
