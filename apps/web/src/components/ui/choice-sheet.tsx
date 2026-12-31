import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useRef,
} from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "./sheet";

/** One entry of a `ChoiceSheet`, the size a finger needs. */
export const sheetChoiceClass =
  "flex min-h-12 w-full cursor-default select-none items-center gap-3 rounded-2xl px-4 py-2.5 text-start text-base font-bold outline-none focus-visible:bg-surface-2 active:bg-surface-2 disabled:opacity-40";

/** The arrow keys, Home and End walk the entries, as in the lists of a wide screen. */
function walk(event: KeyboardEvent, list: HTMLElement | null): void {
  const entries = [...(list?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
  const at = entries.indexOf(document.activeElement as HTMLElement);
  const next = {
    ArrowDown: at + 1,
    ArrowUp: at < 0 ? -1 : at - 1,
    Home: 0,
    End: -1,
  }[event.key];
  if (next === undefined || entries.length === 0) return;
  event.preventDefault();
  entries.at(next % entries.length)?.focus();
}

/**
 * What `Menu`, `ContextActions` and `SelectField` are on a phone: their entries
 * in a `Sheet`, under a heading that says what they are about.
 */
export function ChoiceSheet({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  role,
  layer,
  container,
  finalFocus,
  className,
  "data-testid": testId,
  children,
}: {
  open: boolean;
  /** `how` it closed, as `Sheet` says it. */
  onOpenChange(open: boolean, how?: string): void;
  trigger?: ReactElement<Record<string, unknown>>;
  title: ReactNode;
  /** A line under the title: the words of a message. */
  description?: ReactNode;
  role: "menu" | "listbox";
  layer?: string;
  /** Where it is drawn (default: the end of the page). */
  container?: RefObject<HTMLElement | null>;
  /** Where the focus goes once it closes; default: back where it came from. */
  finalFocus?: ComponentProps<typeof Sheet>["finalFocus"];
  className?: string;
  "data-testid"?: string;
  children: ReactNode;
}) {
  const popup = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      trigger={trigger}
      popupRef={popup}
      initialFocus={popup}
      layer={layer}
      container={container}
      finalFocus={finalFocus}
      className={className}
      // On the sheet, which has the focus when it opens: the first arrow already walks.
      onKeyDown={(event) => walk(event, list.current)}
      data-testid={testId}
    >
      <header className="px-6 pt-3 pb-2 text-center">
        <SheetTitle className="line-clamp-2 font-black [overflow-wrap:anywhere]">
          {title}
        </SheetTitle>
        {description && (
          <SheetDescription className="truncate text-sm text-ink-soft">
            {description}
          </SheetDescription>
        )}
      </header>
      <SheetContent className="min-h-0 flex-1 overflow-y-auto px-3 pb-safe">
        {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: a menu and a listbox both take a label. */}
        <div
          ref={list}
          role={role}
          aria-label={typeof title === "string" ? title : undefined}
          className="flex flex-col pb-3"
        >
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
}
