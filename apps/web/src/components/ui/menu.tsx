import { ContextMenu } from "@base-ui/react/context-menu";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { type ReactElement, type ReactNode, useState } from "react";
import { cn } from "#/lib/cn";
import { useWideWhileOpen } from "#/lib/media-query";
import { useBackToClose } from "#/lib/overlay-history";
import { ChoiceSheet, sheetChoiceClass } from "./choice-sheet";

export interface MenuAction {
  /** Names the action among its menu's when its label can change while the menu is open. */
  id?: string;
  label: string;
  icon?: ReactNode;
  /** Destructive actions are shown in the danger colour. */
  danger?: boolean;
  disabled?: boolean;
  /** Why it is refused right now: it is dimmed and can still be pressed, to be told (`onSelect`). */
  refused?: string;
  onSelect(): void;
}

/**
 * A key for each action of a menu: its `id`, else its label with how many equal labels came
 * before it. Labels alone collided: two actions are both empty while their strings load, and two
 * may read the same.
 */
export function menuActionKeys(actions: readonly MenuAction[]): string[] {
  const seen = new Map<string, number>();
  return actions.map((action) => {
    if (action.id !== undefined) return `id:${action.id}`;
    const before = seen.get(action.label) ?? 0;
    seen.set(action.label, before + 1);
    return `${before}:${action.label}`;
  });
}

const POPUP = cn(
  "sticker max-h-[var(--available-height)] min-w-44 overflow-y-auto origin-[var(--transform-origin)] rounded-2xl bg-surface p-1.5 outline-none",
  "transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
);

interface QuickChoices {
  label: string;
  items: { key: string; label: string; content: ReactNode; onSelect(): void }[];
}

/** The entries of an anchored menu (`ContextMenu.Item` is the same part as `Menu.Item`). */
function MenuItems({ actions }: { actions: MenuAction[] }) {
  const keys = menuActionKeys(actions);
  return actions.map((action, index) => (
    <BaseMenu.Item
      key={keys[index]}
      disabled={action.disabled}
      aria-description={action.refused}
      onClick={action.onSelect}
      className={cn(
        "flex cursor-default select-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-bold outline-none",
        "data-[highlighted]:bg-surface-2 data-[disabled]:opacity-40",
        action.danger && "text-danger",
        action.refused && "opacity-55",
      )}
    >
      {action.icon && (
        <span className="grid size-5 place-items-center [&>svg]:size-5">{action.icon}</span>
      )}
      {action.label}
    </BaseMenu.Item>
  ));
}

/** The same entries on a phone: a sheet, named after what they are about. */
function MenuSheet({
  actions,
  quick,
  onOpenChange,
  ...sheet
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  trigger?: ReactElement<Record<string, unknown>>;
  title: string;
  description?: ReactNode;
  layer?: string;
  actions: MenuAction[];
  quick?: QuickChoices;
}) {
  const keys = menuActionKeys(actions);
  // In the press itself: sharing and copying are allowed only there.
  const choose = (onSelect: () => void) => () => {
    onSelect();
    onOpenChange(false);
  };
  return (
    <ChoiceSheet role="menu" onOpenChange={onOpenChange} {...sheet}>
      {quick && (
        // biome-ignore lint/a11y/useSemanticElements: a group of menu items, not of form fields.
        <div
          role="group"
          aria-label={quick.label}
          className="mb-1 flex items-center justify-between border-b-2 border-line px-1 pb-2"
        >
          {quick.items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              aria-label={item.label}
              onClick={choose(item.onSelect)}
              className="grid size-11 select-none place-items-center rounded-xl text-2xl outline-none focus-visible:bg-surface-2 active:bg-surface-2 [&>svg]:size-5"
            >
              {item.content}
            </button>
          ))}
        </div>
      )}
      {actions.map((action, index) => (
        <button
          key={keys[index]}
          type="button"
          role="menuitem"
          disabled={action.disabled}
          aria-description={action.refused}
          onClick={choose(action.onSelect)}
          className={cn(
            sheetChoiceClass,
            action.danger && "text-danger",
            action.refused && "opacity-55",
          )}
        >
          {action.icon && (
            <span className="grid size-5 shrink-0 place-items-center [&>svg]:size-5">
              {action.icon}
            </span>
          )}
          <span className="min-w-0 flex-1">{action.label}</span>
        </button>
      ))}
    </ChoiceSheet>
  );
}

/**
 * Actions behind a trigger (usually a "more" icon button): a list hanging off
 * it on a wide screen, a `Sheet` on a phone, in the form it opened in until it
 * closes. `trigger` is the element that opens it; it must forward its props
 * and ref, which `Button` and plain DOM elements do.
 */
export function Menu({
  trigger,
  title,
  description,
  actions,
  align = "end",
  onOpenChange,
  layer = "z-50",
}: {
  trigger: ReactElement<Record<string, unknown>>;
  /** What the actions are about (a person, a note, a talk): the sheet's heading on a phone. */
  title: string;
  /** A line under the heading. */
  description?: ReactNode;
  actions: MenuAction[];
  align?: "start" | "center" | "end";
  /** Told when the menu opens or closes, e.g. to load what its actions depend on. */
  onOpenChange?(open: boolean): void;
  /** Its layer: above a full-screen layer such as a call. */
  layer?: string;
}) {
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  const wide = useWideWhileOpen(open);
  useBackToClose(open && wide, () => setOpen(false));
  if (!wide)
    return (
      <MenuSheet
        {...{ open, trigger, title, description, layer, actions }}
        onOpenChange={setOpen}
      />
    );
  return (
    <BaseMenu.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner align={align} sideOffset={8} className={cn(layer, "outline-none")}>
          <BaseMenu.Popup className={POPUP}>
            <MenuItems actions={actions} />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/**
 * The same menu opened by something else than a trigger around it: `anchor` is the button that was
 * pressed, which the list hangs off on a wide screen.
 */
export function MenuAt({
  open,
  onOpenChange,
  anchor,
  title,
  actions,
  side,
  align = "end",
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  anchor: HTMLElement | null;
  title: string;
  actions: MenuAction[];
  side?: "right" | "bottom";
  align?: "start" | "center" | "end";
}) {
  const wide = useWideWhileOpen(open);
  useBackToClose(open && wide, () => onOpenChange(false));
  if (!wide) return <MenuSheet {...{ open, onOpenChange, title, actions }} />;
  return (
    <BaseMenu.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          anchor={anchor}
          side={side}
          align={align}
          sideOffset={8}
          className="z-50 outline-none"
        >
          <BaseMenu.Popup aria-label={title} finalFocus={() => anchor} className={POPUP}>
            <MenuItems actions={actions} />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/**
 * Gives `children` a menu of actions on right-click and on long-press, in the
 * forms of `Menu`: at the pointer on a wide screen, a `Sheet` on a phone.
 * `children` must be one element that forwards its props and ref.
 */
export function ContextActions({
  title,
  description,
  actions,
  quick,
  children,
}: {
  /** What the actions are about, as in `Menu`. */
  title: string;
  description?: ReactNode;
  actions: MenuAction[];
  /** A row of one-tap choices above the actions (the quick reactions of a message). */
  quick?: QuickChoices;
  children: ReactElement<Record<string, unknown>>;
}) {
  const [open, setOpen] = useState(false);
  const wide = useWideWhileOpen(open);
  useBackToClose(open && wide, () => setOpen(false));
  if (actions.length === 0 && !quick) return children;
  return (
    <>
      <ContextMenu.Root
        open={open && wide}
        onOpenChange={(next, details) => {
          if (wide) return setOpen(next);
          // A phone's long press opens the sheet; letting go of it is not an answer to it.
          details.cancel();
          if (next) setOpen(true);
        }}
      >
        <ContextMenu.Trigger render={children} />
        <ContextMenu.Portal>
          <ContextMenu.Positioner className="z-50 outline-none">
            <ContextMenu.Popup className={POPUP}>
              {quick && (
                <ContextMenu.Group
                  aria-label={quick.label}
                  className="mb-1 flex items-center gap-0.5 border-b-2 border-line pb-1.5"
                >
                  {quick.items.map((item) => (
                    <ContextMenu.Item
                      key={item.key}
                      aria-label={item.label}
                      onClick={item.onSelect}
                      className="grid size-10 cursor-default select-none place-items-center rounded-xl text-2xl outline-none data-[highlighted]:bg-surface-2 [&>svg]:size-5"
                    >
                      {item.content}
                    </ContextMenu.Item>
                  ))}
                </ContextMenu.Group>
              )}
              <MenuItems actions={actions} />
            </ContextMenu.Popup>
          </ContextMenu.Positioner>
        </ContextMenu.Portal>
      </ContextMenu.Root>
      {!wide && (
        <MenuSheet {...{ open, title, description, actions, quick }} onOpenChange={setOpen} />
      )}
    </>
  );
}
