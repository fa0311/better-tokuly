import { X } from "lucide-react";
import type { MapMouseEvent } from "maplibre-gl";
import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { BackButton } from "#/components/ui/page";
import { Sheet, SheetContent } from "#/components/ui/sheet";
import { useStandsOnBottom } from "#/lib/bottom-sheets";
import { cn } from "#/lib/cn";
import { useMediaQuery } from "#/lib/media-query";
import { useBackToClose } from "#/lib/overlay-history";
import { useTranslation } from "#/lib/use-translation";
import { useMap } from "./map-view";
import { useMapUi } from "./ui-store";

/** Wide screens get the side panel; phones get bottom sheets. */
export const useIsWide = () => useMediaQuery("(min-width: 768px)");

/**
 * Tells the map how much of it an element covers on one side, so that
 * "centre on me" means the centre of what is still visible. The size is
 * measured from the map's edge to the element's far edge.
 */
export function useCoveredInset<T extends HTMLElement>(
  side: "top" | "bottom" | "left",
  enabled = true,
) {
  // The element itself, not a ref to it: what covers the map can arrive late or be replaced by
  // another (the friends' strip takes the place of the "no friends yet" card), and is measured anew.
  const [element, ref] = useState<T | null>(null);
  const id = useId();
  useEffect(() => {
    const frame = element?.closest<HTMLElement>("[data-map-frame]");
    if (!element || !frame || !enabled) return;
    const measure = () => {
      // Layout offsets, not the painted box: a sheet sliding in must report where it will rest.
      let left = 0;
      let top = 0;
      for (
        let node: HTMLElement | null = element;
        node && node !== frame;
        node = node.offsetParent as HTMLElement | null
      ) {
        left += node.offsetLeft;
        top += node.offsetTop;
      }
      const size =
        side === "bottom"
          ? frame.clientHeight - top
          : side === "top"
            ? top + element.offsetHeight
            : left + element.offsetWidth;
      useMapUi.getState().setInset(id, side, Math.max(0, Math.round(size)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(frame);
    return () => {
      observer.disconnect();
      useMapUi.getState().setInset(id, side, null);
    };
  }, [id, side, enabled, element]);
  return ref;
}

/** The control that opened the sheet, to give the focus back to when it closes. */
let opener: HTMLElement | null = null;

export interface MapSheetProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Shown before the title (a face, an emoji). */
  leading?: ReactNode;
  onBack?(): void;
  onClose?(): void;
  children: ReactNode;
  testId?: string;
}

/**
 * The heights a sheet over the map rests at on phones: a peek of its top, and all of it (as tall as
 * its content, up to about half the screen). It opens at the second; dragging below the first
 * closes it.
 */
const SNAP_POINTS = [0.3, 1];

/**
 * The container of everything that opens over the map: on phones a `Sheet` that leaves the map
 * usable (dragged between its heights, down to close), on wide screens a panel along the left
 * edge. Back returns to the panel before (`onBack`) or closes; Escape does the same; a tap on the
 * map itself (not a pin, not a drag) and the close control close it.
 */
export function MapSheet(props: MapSheetProps) {
  const wide = useIsWide();
  const map = useMap();
  const dismiss = props.onClose ?? props.onBack;
  const close = props.onClose;
  // A tap on the map itself is a tap outside the sheet.
  useEffect(() => {
    if (!close) return;
    const listener = (event: MapMouseEvent) => {
      if (event.originalEvent.target === map.getCanvas()) close();
    };
    map.on("click", listener);
    return () => {
      map.off("click", listener);
    };
  }, [map, close]);
  return wide ? (
    <MapPanel {...props} dismiss={dismiss} />
  ) : (
    <MapBottomSheet {...props} dismiss={dismiss} />
  );
}

type Shown = MapSheetProps & { dismiss?: () => void };

/** A sheet someone opened takes the focus, like a dialog would, and gives it back once closed. */
function useTakesFocus(sheet: RefObject<HTMLElement | null>, takesFocus: boolean): void {
  useEffect(() => {
    const element = sheet.current;
    if (!takesFocus || !element) return;
    const active = document.activeElement as HTMLElement | null;
    // Remember what opened the first sheet; sheets opened from inside a sheet keep that origin.
    if (active && active !== document.body && !active.closest("[data-map-sheet]")) opener = active;
    element.focus({ preventScroll: true });
    return () => {
      // Once the last sheet is gone the focus goes back to where it came from.
      setTimeout(() => {
        if (document.querySelector("[data-map-sheet]")) return;
        const lost = !document.activeElement || document.activeElement === document.body;
        if (lost && opener?.isConnected) opener.focus({ preventScroll: true });
        opener = null;
      }, 0);
    };
  }, [takesFocus, sheet]);
}

function MapBottomSheet({
  title,
  subtitle,
  leading,
  onBack,
  onClose,
  children,
  testId,
  dismiss,
}: Shown) {
  const popup = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const [snap, setSnap] = useState<number | string | null>(1);
  useTakesFocus(popup, Boolean(onClose));
  useCoveredHeight(popup, frame);
  return (
    <>
      <span
        hidden
        ref={(marker) => setFrame(marker?.closest<HTMLElement>("[data-map-frame]") ?? null)}
      />
      {frame && (
        <Sheet
          open
          modal={false}
          // The friend list on wide screens has nothing to close; on phones it is a sheet only once
          // opened, so there is always `dismiss` here.
          dismissible={Boolean(dismiss)}
          onOpenChange={(open, how) => {
            if (open) return;
            // Dragged down: the whole stack goes. Back and Escape go one panel back.
            if (how === "swipe") (onClose ?? dismiss)?.();
            else dismiss?.();
          }}
          snapPoints={SNAP_POINTS}
          snapPoint={snap}
          onSnapPointChange={setSnap}
          container={frame}
          // Inside the map, under the tab bar, which floats over the sheet's bottom.
          viewportClassName="absolute z-[29]"
          popupRef={popup}
          initialFocus={onClose ? popup : false}
          finalFocus={false}
          data-testid={testId ?? "map-sheet"}
          data-map-sheet=""
          aria-label={typeof title === "string" ? title : undefined}
          // As tall as its content, up to about half the screen above the tab bar.
          className="glass max-h-[calc(52dvh+5.25rem)] rounded-t-[2rem] pb-[5.25rem]"
        >
          <SheetHeader {...{ title, subtitle, leading, onBack, onClose }} />
          <SheetContent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
            {children}
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

/**
 * Tells the map how much of it the sheet covers, where it rests (moving with a drag does not
 * count), so that "centre on me" means the centre of what is still visible.
 */
function useCoveredHeight(popup: RefObject<HTMLElement | null>, frame: HTMLElement | null) {
  const id = useId();
  useEffect(() => {
    if (!frame) return;
    // The sheet's element arrives a moment after the frame is known (its portal mounts later).
    let element: HTMLElement | null = null;
    let observer: ResizeObserver | undefined;
    let frameRequest = 0;
    const measure = () => {
      if (!element) return;
      // Where it rests, not where a drag or its slide-in has it (`transitionend` measures again).
      if (element.hasAttribute("data-swiping") || element.hasAttribute("data-starting-style"))
        return;
      if (element.getAnimations().some((animation) => animation.playState === "running")) return;
      const covered = frame.getBoundingClientRect().bottom - element.getBoundingClientRect().top;
      useMapUi.getState().setInset(id, "bottom", Math.max(0, Math.round(covered)));
    };
    const attach = () => {
      element = popup.current;
      if (!element) {
        frameRequest = requestAnimationFrame(attach);
        return;
      }
      measure();
      observer = new ResizeObserver(measure);
      observer.observe(element);
      observer.observe(frame);
      element.addEventListener("transitionend", measure);
    };
    attach();
    return () => {
      cancelAnimationFrame(frameRequest);
      observer?.disconnect();
      element?.removeEventListener("transitionend", measure);
      useMapUi.getState().setInset(id, "bottom", null);
    };
  }, [id, popup, frame]);
}

function MapPanel({ title, subtitle, leading, onBack, onClose, children, testId, dismiss }: Shown) {
  const ref = useRef<HTMLElement>(null);
  const covers = useCoveredInset<HTMLElement>("left");
  const stands = useStandsOnBottom(ref);
  const sheet = useCallback(
    (panel: HTMLElement) => {
      covers(panel);
      const release = stands(panel);
      return () => {
        if (typeof release === "function") release();
        covers(null);
      };
    },
    [covers, stands],
  );
  useTakesFocus(ref, Boolean(onClose));
  useBackToClose(Boolean(dismiss), () => dismiss?.());
  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 z-30 flex w-[25.5rem] p-4">
      <section
        ref={sheet}
        data-testid={testId ?? "map-sheet"}
        data-map-sheet
        tabIndex={-1}
        aria-label={typeof title === "string" ? title : undefined}
        onKeyDown={(event) => {
          // Esc closes the sheet — unless it was meant for a dialog or menu opened from it,
          // whose key events bubble here through React although they live elsewhere in the page.
          if (event.key !== "Escape" || !dismiss || event.defaultPrevented) return;
          if (!event.currentTarget.contains(event.target as Node)) return;
          event.stopPropagation();
          dismiss();
        }}
        className="glass sticker-lg pointer-events-auto flex h-full w-full animate-slide-up flex-col overflow-hidden rounded-[2rem] outline-none"
      >
        <SheetHeader {...{ title, subtitle, leading, onBack, onClose }} />
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
          {children}
        </div>
      </section>
    </div>
  );
}

function SheetHeader({
  title,
  subtitle,
  leading,
  onBack,
  onClose,
}: Pick<MapSheetProps, "title" | "subtitle" | "leading" | "onBack" | "onClose">) {
  const { t } = useTranslation("common");
  return (
    <header className="flex items-center gap-2 px-4 pt-2 pb-2 md:pt-4">
      {onBack && <BackButton onBack={onBack} className="-ms-2" />}
      {leading}
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg leading-tight font-black">{title}</h2>
        {subtitle && <p className="truncate text-xs font-bold text-ink-soft">{subtitle}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={t("actions.close")}
          className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2"
        >
          <X className="size-5" />
        </button>
      )}
    </header>
  );
}

/** A titled block inside a sheet. */
export function SheetSection({
  title,
  action,
  children,
  className,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mt-4 first:mt-1", className)}>
      {(title || action) && (
        <div className="mb-1.5 flex items-center gap-2">
          <h3 className="min-w-0 flex-1 truncate text-xs font-black tracking-wide text-ink-soft">
            {title}
          </h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** A small fact as a pill ("バッテリー 42%", "ここに2時間"). */
export function Fact({
  children,
  tone = "plain",
}: {
  children: ReactNode;
  tone?: "plain" | "warn" | "good";
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
        tone === "warn"
          ? "bg-danger/15 text-danger"
          : tone === "good"
            ? "bg-mint/40 text-ink"
            : "bg-surface-2 text-ink-soft",
      )}
    >
      {children}
    </li>
  );
}

/** "Nothing here yet", sized for a sheet. */
export function SheetEmpty({
  emoji,
  title,
  body,
}: {
  emoji: string;
  title: string;
  body?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 py-3">
      <span className="text-3xl" aria-hidden>
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-black">{title}</p>
        {body && <p className="text-xs leading-relaxed text-ink-soft">{body}</p>}
      </div>
    </div>
  );
}
