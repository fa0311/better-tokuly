import { Popover as BasePopover } from "@base-ui/react/popover";
import { type ReactElement, type ReactNode, type RefObject, useRef } from "react";
import { cn } from "#/lib/cn";
import { useWideWhileOpen } from "#/lib/media-query";
import { leftToAbove, useBackToClose } from "#/lib/overlay-history";
import { Sheet } from "./sheet";

export interface PopoverProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The element that opens it (it must forward its props and ref). */
  trigger: ReactElement<Record<string, unknown>>;
  /** Its name, for screen readers. */
  title: string;
  children: ReactNode;
  /** Where the panel hangs off the trigger on wide screens. */
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  /** The panel's size and look on wide screens. */
  className?: string;
  /** The sheet's size on phones. */
  sheetClassName?: string;
  /**
   * Focus goes to the panel itself, not into it: a search box inside would raise the keyboard
   * over what is to be picked.
   */
  focusPanel?: boolean;
  /** Where it is drawn (default: the end of the page); the player, to stay in fullscreen. */
  container?: RefObject<HTMLElement | null>;
  "data-testid"?: string;
}

/**
 * Something to pick from, opened by a trigger: a panel next to the trigger on wide screens, a
 * `Sheet` on phones, kept in the form it opened in until it closes. Closes by a tap outside, Escape, back and (as a sheet) dragging down.
 */
export function Popover({
  open,
  onOpenChange,
  trigger,
  title,
  children,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  className,
  sheetClassName,
  focusPanel,
  container,
  "data-testid": testId,
}: PopoverProps) {
  const wide = useWideWhileOpen(open);
  const popup = useRef<HTMLDivElement>(null);
  if (!wide) {
    return (
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        trigger={trigger}
        title={title}
        popupRef={popup}
        container={container}
        initialFocus={focusPanel ? popup : undefined}
        className={cn("overflow-hidden pb-safe", sheetClassName)}
        data-testid={testId}
      >
        {children}
      </Sheet>
    );
  }
  return (
    <AnchoredPanel
      {...{
        open,
        onOpenChange,
        trigger,
        title,
        side,
        align,
        sideOffset,
        className,
        testId,
        container,
      }}
      focus={focusPanel ? popup : undefined}
      popup={popup}
    >
      {children}
    </AnchoredPanel>
  );
}

function AnchoredPanel({
  open,
  onOpenChange,
  trigger,
  title,
  children,
  side,
  align,
  sideOffset,
  className,
  testId,
  popup,
  focus,
  container,
}: Omit<PopoverProps, "data-testid" | "sheetClassName" | "focusPanel"> & {
  testId?: string;
  popup: RefObject<HTMLDivElement | null>;
  focus?: RefObject<HTMLDivElement | null>;
}) {
  const isOwnEscape = useBackToClose(open, () => onOpenChange(false));
  return (
    <BasePopover.Root
      open={open}
      onOpenChange={(next, details) => {
        if (next || !leftToAbove(details, isOwnEscape)) onOpenChange(next);
      }}
    >
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal container={container}>
        <BasePopover.Positioner
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={12}
          className="z-50 outline-none"
        >
          <BasePopover.Popup
            ref={popup}
            initialFocus={focus}
            aria-label={title}
            data-testid={testId}
            className={cn(
              "sticker-lg flex max-h-[var(--available-height)] origin-[var(--transform-origin)] flex-col overflow-hidden rounded-[1.75rem] bg-surface outline-none",
              "transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              className,
            )}
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
