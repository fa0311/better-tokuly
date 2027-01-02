import { Drawer } from "@base-ui/react/drawer";
import {
  type ComponentProps,
  type KeyboardEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  type UIEventHandler,
  useCallback,
  useRef,
} from "react";
import { cn } from "#/lib/cn";
import { useCoversScreen } from "#/lib/covers-screen";
import { InOverlay, useBackToClose } from "#/lib/overlay-history";
import { setRef, useStandsOnBottom } from "#/lib/toast-room";
import { fullScreenPlace } from "./full-screen";

type Popup = ComponentProps<typeof Drawer.Popup>;

export interface SheetProps {
  open: boolean;
  /** `how` it closed: `"swipe"` (dragged down), `"back"`, or Base UI's other reasons. */
  onOpenChange(open: boolean, how?: string): void;
  /**
   * The name of the sheet, for screen readers only (a sheet that shows its name puts a
   * `SheetTitle` where it belongs instead).
   */
  title?: ReactNode;
  children: ReactNode;
  /**
   * False while the sheet must wait (an answer on its way, a ringing call): outside taps, Escape,
   * back and dragging leave it open. The code still closes it.
   */
  dismissible?: boolean;
  /** The page's address asks for it (`Dialog`). */
  named?: boolean;
  /** The address it is found at again (`useBackToClose`), for a sheet that has one. */
  address?: string;
  /**
   * False keeps what is behind usable (the map under its sheet): no backdrop and no focus trap.
   * What counts as a tap outside is then the feature's to say (a drag on the map is not one):
   * `onOpenChange(false)` from there.
   */
  modal?: boolean;
  /**
   * Heights it rests at, smallest first: fractions of the screen's height (0.5), pixels (148) or
   * `"20rem"`. Dragging moves between them; below the smallest it closes. Without them it rests
   * at its content's height.
   */
  snapPoints?: (number | string)[];
  snapPoint?: number | string | null;
  onSnapPointChange?(snapPoint: number | string | null): void;
  /** The element that opens it (it must forward its props and ref). */
  trigger?: ReactElement<Record<string, unknown>>;
  className?: string;
  initialFocus?: Popup["initialFocus"];
  finalFocus?: Popup["finalFocus"];
  /**
   * Covers the whole screen (a picture, a story, a call): no grabber, no rounded top, and toasts
   * do not make room for it. It still closes by being dragged down.
   */
  fullScreen?: boolean;
  /** Where it is drawn (default: the end of the page). */
  container?: HTMLElement | RefObject<HTMLElement | null> | null;
  /** The layer (`z-…`) of the sheet and its backdrop: above a full-screen layer such as a call. */
  layer?: string;
  /** The layer the sheet moves in (default: the whole screen, above the page). */
  viewportClassName?: string;
  /** Kept pointing at the sheet's element (an object or a callback ref). */
  popupRef?: Ref<HTMLDivElement>;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
  onScroll?: UIEventHandler<HTMLDivElement>;
  "aria-label"?: string;
  /** Data attributes go onto the sheet's element. */
  [data: `data-${string}`]: string | undefined;
}

/**
 * A sheet rising from the bottom of the screen: what every overlay is on a phone. It closes by a tap
 * outside, Escape, back and by being dragged down (Base UI's Drawer); its grabber shows it can be.
 * `Dialog` and `Popover` use it below `sm`; a feature that is a sheet at every width uses it
 * directly.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  children,
  dismissible = true,
  named,
  address,
  modal = true,
  snapPoints,
  snapPoint,
  onSnapPointChange,
  trigger,
  className,
  initialFocus,
  finalFocus,
  fullScreen,
  container,
  layer,
  viewportClassName,
  popupRef,
  ...rest
}: SheetProps) {
  const panel = useRef<HTMLDivElement>(null);
  const kept = useCallback(
    (element: HTMLDivElement) => {
      panel.current = element;
      const release = setRef(popupRef, element);
      return () => {
        panel.current = null;
        release();
      };
    },
    [popupRef],
  );
  const standing = useStandsOnBottom(kept, { over: modal });
  const sheet = fullScreen ? kept : standing;
  const stays = useBackToClose(open, () => onOpenChange(false, "back"), {
    dismissible,
    address,
    named,
    element: panel,
  });
  useCoversScreen(open && fullScreen === true);
  const snapProps =
    snapPoints === undefined
      ? {}
      : {
          snapPoints,
          ...(snapPoint !== undefined && { snapPoint }),
          ...(onSnapPointChange && {
            onSnapPointChange: (next: number | string | null) => onSnapPointChange(next),
          }),
        };
  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!next && !dismissible) {
          details.cancel();
          return;
        }
        if (!next && stays(details)) return;
        onOpenChange(next, details.reason);
      }}
      modal={modal}
      disablePointerDismissal={!dismissible || !modal}
      {...snapProps}
    >
      {trigger && <Drawer.Trigger render={trigger} />}
      <Drawer.Portal container={container}>
        {modal && (
          <Drawer.Backdrop
            // Opened from another layer, it is what keeps that layer's controls from being pressed.
            forceRender={layer !== undefined}
            className={cn(
              "fixed inset-0 z-50 bg-overlay opacity-[calc(1-var(--drawer-swipe-progress,0))]",
              "transition-opacity duration-300 data-[swiping]:duration-0",
              "data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
              layer,
            )}
          />
        )}
        {/* For a browser that lays the keyboard over the page (Safari before iOS 27.3): the sheet stands on it. */}
        <Drawer.VirtualKeyboardProvider>
          <Drawer.Viewport
            className={cn(
              "fixed inset-x-0 top-0 bottom-[var(--drawer-keyboard-inset,0px)] z-50 flex items-end justify-center",
              !modal && "pointer-events-none",
              layer,
              viewportClassName,
            )}
          >
            <Drawer.Popup
              ref={sheet}
              initialFocus={initialFocus}
              finalFocus={finalFocus}
              {...rest}
              className={cn(
                "flex w-full flex-col outline-none",
                fullScreen
                  ? "h-dvh max-h-full bg-black text-white"
                  : "sticker-lg max-h-[min(92dvh,100%)] rounded-t-[2rem] bg-surface",
                // While it leaves, a press is for what it uncovers.
                "touch-auto overscroll-contain data-[open]:pointer-events-auto data-[closed]:pointer-events-none",
                "[transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px)))]",
                "transition-transform duration-300 ease-out-soft data-[swiping]:select-none data-[swiping]:duration-0",
                "data-[ending-style]:[transform:translateY(100%)] data-[starting-style]:[transform:translateY(100%)]",
                "data-[ending-style]:duration-[calc(var(--drawer-swipe-strength,1)*300ms)]",
                className,
              )}
            >
              {!fullScreen && (
                <span
                  aria-hidden
                  data-sheet-grabber=""
                  className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-surface-3"
                />
              )}
              {title !== undefined && <Drawer.Title className="sr-only">{title}</Drawer.Title>}
              <InOverlay value>{children}</InOverlay>
              {fullScreen && open && <div ref={fullScreenPlace} className="contents" />}
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.VirtualKeyboardProvider>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/**
 * The part of a sheet a mouse drag does not move (text can be selected there); a touch drag
 * still does where the content is not scrolling.
 */
export const SheetContent = Drawer.Content;
export const SheetTitle = Drawer.Title;
/** Pressed, it leaves the focus with the field that is typed in: over words not sent it asks, and may not close. */
export function SheetClose(props: ComponentProps<typeof Drawer.Close>) {
  return <Drawer.Close onMouseDown={(event) => event.preventDefault()} {...props} />;
}
export const SheetDescription = Drawer.Description;
