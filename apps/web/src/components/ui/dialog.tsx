import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import {
  type ComponentProps,
  memo,
  type ReactNode,
  type UIEvent,
  useCallback,
  useRef,
} from "react";
import { cn } from "#/lib/cn";
import { useWideWhileOpen } from "#/lib/media-query";
import { InOverlay, useBackToClose } from "#/lib/overlay-history";
import { useTranslation } from "#/lib/use-translation";
import type { SheetPlace } from "#/lib/visit";
import { useFocusPlace } from "./focus-place";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "./sheet";

export interface DialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** Buttons row at the bottom. */
  footer?: ReactNode;
  /** Its foot from edge to edge, in place of `footer`: a bar of controls. */
  foot?: ReactNode;
  className?: string;
  /**
   * False while it must wait for an answer on its way: outside taps, Escape, back and dragging
   * leave it open, and its close control waits in its place. The code still closes it.
   */
  dismissible?: boolean;
  /** The page's address asks for it (`?panel=`): a followed link to that address leaves it open. */
  named?: boolean;
  /** Where the focus goes once it closes (Base UI's `finalFocus`); default: back where it came from, or at what has its place (`useFocusPlace`). */
  finalFocus?: ComponentProps<typeof BaseDialog.Popup>["finalFocus"];
  /** Its layer (`z-…`): above the full-screen layer it is opened from, such as a call. */
  layer?: string;
  /** How far it was read before the page was left from it (`useVisitSheet`): it is there again after back. */
  place?: SheetPlace;
}

/**
 * What scrolls in a dialog that is read on from `place`: its body or, where the window is low, the whole of it
 * (`whole`). Both are kept there, and the one that does not scroll takes and tells nothing.
 */
function useReadFrom(place: SheetPlace | undefined) {
  const popup = useRef<HTMLDivElement>(null);
  const from = useRef(place);
  from.current = place;
  const readOn = useCallback((element: HTMLDivElement | null) => {
    if (element && from.current) element.scrollTop = from.current.top;
  }, []);
  const onScroll = ({ currentTarget }: UIEvent<HTMLElement>) => {
    if (place) place.top = currentTarget.scrollTop;
  };
  const popupRef = useCallback(
    (element: HTMLDivElement | null) => {
      popup.current = element;
      readOn(element);
    },
    [readOn],
  );
  return {
    popup,
    body: { ref: readOn, onScroll },
    whole: {
      onScroll,
      // Read on, it has the focus itself: the first control in it would bring its top back.
      initialFocus: place?.top ? popup : undefined,
    },
    popupRef,
  };
}

const header = "flex items-start gap-3 px-6 pt-4 sm:pt-6";
const titleClass = "text-xl font-black leading-snug";
const descriptionClass = "mt-1 text-sm text-ink-soft";
const closeClass =
  "grid size-11 shrink-0 place-items-center rounded-full enabled:hover:bg-surface-2 disabled:opacity-50";
// A field the keyboard brings into view comes whole, not its line of text alone.
const body =
  "min-h-0 flex-1 scroll-py-20 overflow-y-auto px-6 py-5 cramped:flex-none cramped:overflow-visible";
const whole = "cramped:scroll-py-4 cramped:overflow-y-auto";
const footerClass = "flex flex-wrap justify-end gap-2 px-6 pb-6 pb-safe";

/**
 * A modal. On phones it is a `Sheet` from the bottom (dragging it down closes it); on wider screens a
 * centred card, in the form it opened in until it closes (`useWideWhileOpen`). Outside taps,
 * Escape, back and the close control close it, and ask first over something unsent (`UnsentChoices`).
 */
export function Dialog({ title, description, children, footer, foot, ...props }: DialogProps) {
  const { open } = props;
  const back = useFocusPlace(open);
  const shown = (part: ReactNode) => part && <AsItWas open={open}>{part}</AsItWas>;
  const all = {
    ...props,
    finalFocus: props.finalFocus ?? back,
    title: shown(title),
    description: shown(description),
    // With nothing in it too: what it was about is often gone with the answer.
    children: <AsItWas open={open}>{children}</AsItWas>,
    footer: shown(footer),
    foot: shown(foot),
  };
  return useWideWhileOpen(open) ? <CentredDialog {...all} /> : <DialogSheet {...all} />;
}

/**
 * What a dialog shows stays as it was while it leaves: whoever opened it has often let go already of what it was
 * about (`title={t("…", { name: deleting?.name })}`), and it would lose its words and its height on the way out.
 */
const AsItWas = memo(
  ({ children }: { open: boolean; children: ReactNode }) => children,
  (_before, { open }) => !open,
);

/**
 * The buttons at the end of a form that is all of a dialog: in view while its fields scroll under them, as a
 * `footer` is, down to the edge of the body (its padding is part of what they stick to). `FormDialog` has them already.
 */
export function DialogActions({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "sticky -bottom-5 z-10 -mx-6 -mt-2 -mb-5 flex shrink-0 flex-wrap justify-end gap-2 bg-surface px-6 pt-2 pb-safe cramped:static",
        className,
      )}
    >
      {children}
    </div>
  );
}

function DialogSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  foot,
  className,
  dismissible = true,
  named,
  finalFocus,
  layer,
  place,
}: DialogProps) {
  const { t } = useTranslation("common");
  const read = useReadFrom(place);
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      dismissible={dismissible}
      named={named}
      finalFocus={finalFocus}
      layer={layer}
      popupRef={read.popupRef}
      {...read.whole}
      className={cn(whole, className)}
    >
      <header className={header}>
        <div className="min-w-0 flex-1">
          <SheetTitle className={titleClass}>{title}</SheetTitle>
          {description && (
            <SheetDescription className={descriptionClass}>{description}</SheetDescription>
          )}
        </div>
        <SheetClose aria-label={t("actions.close")} disabled={!dismissible} className={closeClass}>
          <X className="size-5" />
        </SheetClose>
      </header>
      <SheetContent className={body} {...read.body}>
        {children}
      </SheetContent>
      {footer && <footer className={footerClass}>{footer}</footer>}
      {foot}
    </Sheet>
  );
}

function CentredDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  foot,
  className,
  dismissible = true,
  named,
  finalFocus,
  layer,
  place,
}: DialogProps) {
  const { t } = useTranslation("common");
  const read = useReadFrom(place);
  const stays = useBackToClose(open, () => onOpenChange(false), {
    dismissible,
    named,
    element: read.popup,
  });
  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!next && !dismissible) {
          details.cancel();
          return;
        }
        if (!next && stays(details)) return;
        onOpenChange(next);
      }}
      disablePointerDismissal={!dismissible}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop
          forceRender={layer !== undefined}
          className={cn(
            "fixed inset-0 z-50 bg-overlay transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
            layer,
          )}
        />
        <BaseDialog.Popup
          ref={read.popupRef}
          {...read.whole}
          finalFocus={finalFocus}
          className={cn(
            "sticker-lg fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-[2rem] bg-surface outline-none",
            // Its height follows a keyboard at once: easing after it, a field just brought into view would slide out again.
            "transition-[opacity,translate] duration-300 ease-out-soft data-[ending-style]:-translate-y-[45%] data-[ending-style]:opacity-0 data-[starting-style]:-translate-y-[45%] data-[starting-style]:opacity-0",
            whole,
            layer,
            className,
          )}
        >
          <header className={header}>
            <div className="min-w-0 flex-1">
              <BaseDialog.Title className={titleClass}>{title}</BaseDialog.Title>
              {description && (
                <BaseDialog.Description className={descriptionClass}>
                  {description}
                </BaseDialog.Description>
              )}
            </div>
            <BaseDialog.Close
              aria-label={t("actions.close")}
              disabled={!dismissible}
              // The field keeps the focus it has, as of `SheetClose`.
              onMouseDown={(event) => event.preventDefault()}
              className={closeClass}
            >
              <X className="size-5" />
            </BaseDialog.Close>
          </header>
          <div className={body} {...read.body}>
            <InOverlay value>{children}</InOverlay>
          </div>
          {footer && <footer className={footerClass}>{footer}</footer>}
          {/* Its corners are the card's; what it shows above itself is not cut. */}
          {foot && (
            <div className="shrink-0 [clip-path:inset(-100vh_0_0_0_round_0_0_1.9rem_1.9rem)]">
              {foot}
            </div>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export interface ModalProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** Its name, for screen readers (it shows no title of its own). */
  label: string;
  children: ReactNode;
  /** The card's place and size on wide screens (centred by default). */
  className?: string;
  /** The sheet's size on phones. */
  sheetClassName?: string;
  initialFocus?: ComponentProps<typeof BaseDialog.Popup>["initialFocus"];
  "data-testid"?: string;
}

/**
 * A modal laid out by its content (a search palette): a `Sheet` on phones, a card on wide screens
 * (kept in the form it opened in until it closes), without the header and padding of `Dialog`. Closes like every overlay; its close control is
 * `onOpenChange(false)`.
 */
export function Modal({
  open,
  onOpenChange,
  label,
  children,
  className,
  sheetClassName,
  initialFocus,
  "data-testid": testId,
}: ModalProps) {
  const wide = useWideWhileOpen(open);
  const card = useRef<HTMLDivElement>(null);
  const stays = useBackToClose(open && wide, () => onOpenChange(false), { element: card });
  if (!wide) {
    return (
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        title={label}
        initialFocus={initialFocus}
        className={sheetClassName}
        data-testid={testId}
      >
        {children}
      </Sheet>
    );
  }
  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next, details) => {
        if (next || !stays(details)) onOpenChange(next);
      }}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-overlay transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <BaseDialog.Popup
          ref={card}
          initialFocus={initialFocus}
          aria-label={label}
          data-testid={testId}
          className={cn(
            "sticker-lg fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-[2rem] bg-surface outline-none",
            "transition-[opacity,scale] duration-200 ease-out-soft data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            className,
          )}
        >
          <InOverlay value>{children}</InOverlay>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
