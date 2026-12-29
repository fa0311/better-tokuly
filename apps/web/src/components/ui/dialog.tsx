import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { type ComponentProps, type ReactNode, useRef } from "react";
import { cn } from "#/lib/cn";
import { useWideWhileOpen } from "#/lib/media-query";
import { leftToAbove, useBackToClose } from "#/lib/overlay-history";
import { useTranslation } from "#/lib/use-translation";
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
   * leave it open, and it has no close control. The code still closes it.
   */
  dismissible?: boolean;
  /** Its `onOpenChange(false)` asks about unsent words by itself: a followed link does not ask as well. */
  asksItself?: boolean;
  /** The page's address asks for it (`?panel=`): a followed link to that address leaves it open. */
  named?: boolean;
  /** Where the focus goes once it closes (Base UI's `finalFocus`); default: back where it came from. */
  finalFocus?: ComponentProps<typeof BaseDialog.Popup>["finalFocus"];
  /** Its layer (`z-…`): above the full-screen layer it is opened from, such as a call. */
  layer?: string;
}

const header = "flex items-start gap-3 px-6 pt-4 sm:pt-6";
const titleClass = "text-xl font-black leading-snug";
const descriptionClass = "mt-1 text-sm text-ink-soft";
const closeClass = "grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2";
const body = "min-h-0 flex-1 overflow-y-auto px-6 py-5";
const footerClass = "flex justify-end gap-2 px-6 pb-6 pb-safe";

/**
 * A modal. On phones it is a `Sheet` from the bottom (dragging it down closes it); on wider screens a
 * centred card, in the form it opened in until it closes (`useWideWhileOpen`). Outside taps,
 * Escape, back and the close control close it.
 */
export function Dialog(props: DialogProps) {
  return useWideWhileOpen(props.open) ? <CentredDialog {...props} /> : <DialogSheet {...props} />;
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
  asksItself,
  named,
  finalFocus,
  layer,
}: DialogProps) {
  const { t } = useTranslation("common");
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      dismissible={dismissible}
      asksItself={asksItself}
      named={named}
      finalFocus={finalFocus}
      layer={layer}
      className={className}
    >
      <header className={header}>
        <div className="min-w-0 flex-1">
          <SheetTitle className={titleClass}>{title}</SheetTitle>
          {description && (
            <SheetDescription className={descriptionClass}>{description}</SheetDescription>
          )}
        </div>
        {dismissible && (
          <SheetClose aria-label={t("actions.close")} className={closeClass}>
            <X className="size-5" />
          </SheetClose>
        )}
      </header>
      <SheetContent className={body}>{children}</SheetContent>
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
  asksItself,
  named,
  finalFocus,
  layer,
}: DialogProps) {
  const { t } = useTranslation("common");
  const card = useRef<HTMLDivElement>(null);
  const isOwnEscape = useBackToClose(open, () => onOpenChange(false), {
    dismissible,
    asksItself,
    named,
    element: card,
  });
  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={(next, details) => {
        if (!next && !dismissible) {
          details.cancel();
          return;
        }
        if (!next && leftToAbove(details, isOwnEscape)) return;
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
          ref={card}
          finalFocus={finalFocus}
          className={cn(
            "sticker-lg fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-[2rem] bg-surface outline-none",
            "transition-all duration-300 ease-out-soft data-[ending-style]:-translate-y-[45%] data-[ending-style]:opacity-0 data-[starting-style]:-translate-y-[45%] data-[starting-style]:opacity-0",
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
            {dismissible && (
              <BaseDialog.Close aria-label={t("actions.close")} className={closeClass}>
                <X className="size-5" />
              </BaseDialog.Close>
            )}
          </header>
          <div className={body}>{children}</div>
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
  const isOwnEscape = useBackToClose(open && wide, () => onOpenChange(false), { element: card });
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
        if (next || !leftToAbove(details, isOwnEscape)) onOpenChange(next);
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
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
