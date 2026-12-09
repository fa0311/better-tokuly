import { ContextMenu } from "@base-ui/react/context-menu";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { type ReactElement, type ReactNode, useState } from "react";
import { cn } from "#/lib/cn";
import { useBackToClose } from "#/lib/overlay-history";

export interface MenuAction {
  label: string;
  icon?: ReactNode;
  /** Destructive actions are shown in the danger colour. */
  danger?: boolean;
  disabled?: boolean;
  onSelect(): void;
}

/**
 * A dropdown of actions hanging off a trigger (usually a "more" icon button).
 * `trigger` is the element that opens it; it must forward its props and ref,
 * which `Button` and plain DOM elements do.
 */
export function Menu({
  trigger,
  actions,
  align = "end",
  onOpenChange,
  className = "z-50",
}: {
  trigger: ReactElement<Record<string, unknown>>;
  actions: MenuAction[];
  align?: "start" | "center" | "end";
  /** Told when the menu opens or closes, e.g. to load what its actions depend on. */
  onOpenChange?(open: boolean): void;
  /** The popup's layer (and anything else on its positioner): above a full-screen layer such as a call. */
  className?: string;
}) {
  const [open, setOpenState] = useState(false);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };
  useBackToClose(open, () => setOpen(false));
  return (
    <BaseMenu.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner align={align} sideOffset={8} className={cn(className, "outline-none")}>
          <BaseMenu.Popup
            className={cn(
              "sticker min-w-44 origin-[var(--transform-origin)] rounded-2xl bg-surface p-1.5 outline-none",
              "transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            )}
          >
            {actions.map((action) => (
              <BaseMenu.Item
                key={action.label}
                disabled={action.disabled}
                onClick={action.onSelect}
                className={cn(
                  "flex cursor-default select-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-bold outline-none",
                  "data-[highlighted]:bg-surface-2 data-[disabled]:opacity-40",
                  action.danger && "text-danger",
                )}
              >
                {action.icon && (
                  <span className="grid size-5 place-items-center [&>svg]:size-5">
                    {action.icon}
                  </span>
                )}
                {action.label}
              </BaseMenu.Item>
            ))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/**
 * Gives `children` a menu of actions on right-click (and on long-press on
 * touch screens), looking like the `Menu` primitive. `children` must be one
 * element that forwards its props and ref.
 */
export function ContextActions({
  actions,
  quick,
  children,
}: {
  actions: MenuAction[];
  /** A row of one-tap choices above the actions (the quick reactions of a message). */
  quick?: {
    label: string;
    items: { key: string; label: string; content: ReactNode; onSelect(): void }[];
  };
  children: ReactElement<Record<string, unknown>>;
}) {
  const [open, setOpen] = useState(false);
  useBackToClose(open, () => setOpen(false));
  if (actions.length === 0 && !quick) return children;
  return (
    <ContextMenu.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <ContextMenu.Trigger render={children} />
      <ContextMenu.Portal>
        <ContextMenu.Positioner className="z-50 outline-none">
          <ContextMenu.Popup className="sticker min-w-44 origin-[var(--transform-origin)] rounded-2xl bg-surface p-1.5 outline-none transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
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
            {actions.map((action) => (
              <ContextMenu.Item
                key={action.label}
                disabled={action.disabled}
                onClick={action.onSelect}
                className={cn(
                  "flex cursor-default select-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-bold outline-none data-[disabled]:opacity-40 data-[highlighted]:bg-surface-2",
                  action.danger && "text-danger",
                )}
              >
                {action.icon && (
                  <span className="grid size-5 place-items-center [&>svg]:size-5">
                    {action.icon}
                  </span>
                )}
                {action.label}
              </ContextMenu.Item>
            ))}
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
