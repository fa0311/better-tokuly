import type { SectionParent } from "@tokuly/core/navigation";
import { Feather, RefreshCw } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import {
  HeaderButton,
  PageBody,
  PageHeader,
  PageHeaderRow,
  useDefaultBack,
} from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/cn";
import type { FirstRead } from "#/lib/hold";
import { SCREEN_KEYS, useHotkeys } from "#/lib/hotkeys";
import { PULL_THRESHOLD, usePullToRefresh } from "#/lib/pull-to-refresh";
import { useTranslation } from "#/lib/use-translation";
import { useInDeckColumnDetail } from "#/seams/deck";
import { type ComposeContext, openCompose } from "./compose-store";

export interface NotesPageProps {
  title: ReactNode;
  /**
   * Where the back button goes when the page was opened directly (it
   * returns to where the person came from otherwise); the page above this
   * one when left out. Top-level pages have none.
   */
  back?: string;
  /** Extra controls at the right of the header. */
  actions?: ReactNode;
  /** Under the header, above the columns: tabs. Sticks with the header. */
  toolbar?: ReactNode;
  /** A second column on wide screens (trends); phones do not show it. */
  aside?: ReactNode;
  /** The sub-pages this page switches between (ノート's), above the toolbar. It then has no way back. */
  section?: SectionParent;
  /** Re-reads what the page shows: wired to pull-to-refresh and to a button in the header. */
  onRefresh?(): Promise<unknown>;
  /** The first reads that decide what stands above the list (see `Page`). */
  waitFor?: FirstRead[];
  children: ReactNode;
}

/**
 * The frame of every notes page: the same sticky header and centred column
 * as other pages, plus what timelines need — the scrolling element (for
 * virtualised lists), pull to refresh, and a second column on wide screens.
 */
export function NotesPage({
  title,
  back,
  actions,
  toolbar,
  aside,
  section,
  onRefresh,
  waitFor,
  children,
}: NotesPageProps) {
  const { t } = useTranslation("notes");
  const defaultBack = useDefaultBack();
  const backTarget =
    back !== undefined ? { fallback: back } : section === undefined ? defaultBack : undefined;
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [header, setHeader] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);
  // Opened inside a deck column, whose header has the way back.
  const inColumn = useInDeckColumnDetail();
  // Things that stick below the header (the "new notes" pill) need to know how tall it is.
  useEffect(() => {
    if (!scroller || !header) return;
    const measure = () => scroller.style.setProperty("--notes-header", `${header.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, [scroller, header]);
  const pull = usePullToRefresh(scroller, onRefresh);
  const width = aside ? "medium" : "narrow";

  const refresh = async () => {
    if (!onRefresh || busy) return;
    setBusy(true);
    try {
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Scroller
      ref={setScroller}
      data-testid="notes-scroller"
      // The pull is the timeline's own: the browser's reload must not start beside it.
      className={cn("relative", onRefresh && "overscroll-y-contain")}
    >
      <PageHeader
        ref={setHeader}
        title={title}
        back={inColumn ? false : (backTarget ?? false)}
        width={width}
        section={section}
        actions={
          <>
            {actions}
            {onRefresh && (
              <HeaderButton label={t("shell.refresh")} onClick={() => void refresh()}>
                <RefreshCw
                  className={cn(
                    "size-5 text-ink-soft",
                    (busy || pull.refreshing) && "animate-spin",
                  )}
                />
              </HeaderButton>
            )}
          </>
        }
      >
        {toolbar && <PageHeaderRow width={width}>{toolbar}</PageHeaderRow>}
      </PageHeader>

      {pull.distance > 0 && (
        <div aria-hidden className="pointer-events-none sticky top-20 z-10 flex h-0 justify-center">
          <span
            className="sticker-sm grid size-10 place-items-center rounded-full bg-surface text-brand"
            style={{
              transform: `translateY(${pull.distance - 28}px) rotate(${pull.distance * 4}deg)`,
              opacity: Math.min(1, pull.distance / PULL_THRESHOLD),
            }}
          >
            {pull.refreshing ? <Spinner className="size-5" /> : <RefreshCw className="size-5" />}
          </span>
        </div>
      )}

      <PageBody
        width={width}
        waitFor={waitFor}
        className={aside ? "lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-6" : undefined}
      >
        <div className={cn("min-w-0", aside && "mx-auto w-full max-w-2xl lg:mx-0 lg:max-w-none")}>
          {children}
        </div>
        {aside && <aside className="hidden lg:block">{aside}</aside>}
      </PageBody>
    </Scroller>
  );
}

/**
 * The floating "write a note" button of notes pages, with its keyboard
 * shortcut: `N` opens the composer whenever nothing is being typed and no
 * dialog is open.
 */
export function ComposeButton({ context }: { context?: ComposeContext }) {
  const { t } = useTranslation("notes");
  useHotkeys("n", () => openCompose(context), SCREEN_KEYS);

  return (
    <button
      type="button"
      aria-label={t("compose.open")}
      aria-keyshortcuts="N"
      title={t("compose.openHint")}
      onClick={() => openCompose(context)}
      className="sticker-lg pressable fixed right-4 bottom-[calc(max(env(safe-area-inset-bottom),0.75rem)+4.75rem)] z-30 grid size-14 place-items-center rounded-full bg-lime text-[#17122b] md:right-8 md:bottom-8 md:size-16"
    >
      <Feather className="size-6 md:size-7" strokeWidth={2.5} />
    </button>
  );
}
