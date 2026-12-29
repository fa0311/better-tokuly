import { ContextMenu } from "@base-ui/react/context-menu";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import {
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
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
  /** It is a switch, and on. */
  checked?: boolean;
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

/** What a screen reader hears of an action that is a switch. */
const switchOf = ({ checked }: MenuAction) =>
  checked === undefined ? {} : { role: "menuitemcheckbox", "aria-checked": checked };

/** The entries of an anchored menu (`ContextMenu.Item` is the same part as `Menu.Item`). */
function MenuItems({ actions }: { actions: MenuAction[] }) {
  const keys = menuActionKeys(actions);
  return actions.map((action, index) => (
    <BaseMenu.Item
      key={keys[index]}
      disabled={action.disabled}
      aria-description={action.refused}
      {...switchOf(action)}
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
      {action.checked && <Check className="ms-auto size-5 text-brand" aria-hidden />}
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
          {...switchOf(action)}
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
          {action.checked && <Check className="size-5 shrink-0 text-brand" aria-hidden />}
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
  defaultOpen = false,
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
  /** Open from the start: its trigger was pressed before the menu's code was there. */
  defaultOpen?: boolean;
  /** Told when the menu opens or closes, e.g. to load what its actions depend on. */
  onOpenChange?(open: boolean): void;
  /** Its layer: above a full-screen layer such as a call. */
  layer?: string;
}) {
  const [open, setOpenState] = useState(defaultOpen);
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

/** One setting of a `SettingsMenu`: a value among several. */
export interface MenuSetting<Value extends string | number = string | number> {
  key: string;
  label: string;
  value: Value;
  choices: { value: Value; label: string /** The language of its label. */; lang?: string }[];
  /** What its entry says is chosen, where that is more than the choice's label. */
  now?: string;
  disabled?: boolean;
  onChange(value: Value): void;
}

/** Checks a setting's value against its own choices, before settings of several kinds share a list. */
export const menuSetting = <Value extends string | number>(
  setting: MenuSetting<Value>,
): MenuSetting => setting;

const chosenOf = ({ now, choices, value }: MenuSetting) =>
  now ?? choices.find((choice) => choice.value === value)?.label ?? "";

/** The menu lies on a picture: dark in both themes. The player it may be drawn in has no line height. */
const ON_PICTURE = "leading-normal border-0 bg-black/90 text-white backdrop-blur";
const ON_PICTURE_ENTRY =
  "flex h-10 shrink-0 cursor-default select-none items-center gap-2 rounded-xl px-3 text-sm font-bold outline-none data-[disabled]:opacity-40 data-[highlighted]:bg-white/15 data-[popup-open]:bg-white/15";

interface SettingsMenuProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  trigger: ReactElement<Record<string, unknown>>;
  /** Its name, and on a phone the heading of the sheet. */
  title: string;
  settings: MenuSetting[];
  /** Where it is drawn (default: the end of the page): what fills the screen in fullscreen. */
  container?: RefObject<HTMLElement | null>;
  "data-testid"?: string;
}

/**
 * Settings on a picture (the player's gear): each entry opens the choices of one setting, and a pick
 * applies it and closes the menu. A menu whose choices are submenus on a wide screen, a sheet with a
 * page per setting on a phone. The page behind stays as it is, its scroll bar too (`modal`).
 */
export function SettingsMenu(props: SettingsMenuProps) {
  const { open, onOpenChange, trigger, title, settings, container, "data-testid": testId } = props;
  const wide = useWideWhileOpen(open);
  useBackToClose(open && wide, () => onOpenChange(false));
  if (!wide) return <SettingsSheet {...props} />;
  return (
    <BaseMenu.Root open={open} onOpenChange={(next) => onOpenChange(next)} modal={false}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal container={container}>
        <BaseMenu.Positioner
          side="top"
          align="end"
          sideOffset={8}
          collisionPadding={12}
          // The player's own layer passes the pointer through to the picture.
          className="pointer-events-auto z-50 outline-none"
        >
          <BaseMenu.Popup
            aria-label={title}
            data-testid={testId}
            className={cn(POPUP, "w-60 shadow-none", ON_PICTURE)}
          >
            {settings.map((setting) => (
              <SettingSubmenu key={setting.key} setting={setting} container={container} />
            ))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

function SettingSubmenu({
  setting,
  container,
}: {
  setting: MenuSetting;
  container?: RefObject<HTMLElement | null>;
}) {
  return (
    <BaseMenu.SubmenuRoot>
      <BaseMenu.SubmenuTrigger disabled={setting.disabled} className={ON_PICTURE_ENTRY}>
        <span className="flex-1">{setting.label}</span>
        <span className="max-w-24 truncate text-white/70">{chosenOf(setting)}</span>
        <ChevronRight className="size-4 text-white/70 rtl:-scale-x-100" aria-hidden />
      </BaseMenu.SubmenuTrigger>
      <BaseMenu.Portal container={container}>
        <BaseMenu.Positioner
          side="inline-start"
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="pointer-events-auto z-50 outline-none"
        >
          <BaseMenu.Popup className={cn(POPUP, "shadow-none", ON_PICTURE)}>
            <BaseMenu.RadioGroup value={setting.value} onValueChange={setting.onChange}>
              {setting.choices.map((choice) => (
                <BaseMenu.RadioItem
                  key={choice.value}
                  value={choice.value}
                  label={choice.label}
                  closeOnClick
                  className={ON_PICTURE_ENTRY}
                >
                  <span className="size-4">
                    <BaseMenu.RadioItemIndicator>
                      <Check className="size-4" aria-hidden />
                    </BaseMenu.RadioItemIndicator>
                  </span>
                  <span lang={choice.lang} className="min-w-0 flex-1 truncate">
                    {choice.label}
                  </span>
                </BaseMenu.RadioItem>
              ))}
            </BaseMenu.RadioGroup>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.SubmenuRoot>
  );
}

const ON_PICTURE_CHOICE = cn(sheetChoiceClass, "focus-visible:bg-white/15 active:bg-white/15");

function SettingsSheet({
  open,
  onOpenChange,
  trigger,
  title,
  settings,
  container,
  "data-testid": testId,
}: SettingsMenuProps) {
  const [page, setPage] = useState<string | null>(null);
  const setting = settings.find((entry) => entry.key === page && !entry.disabled);
  const list = useRef<HTMLDivElement>(null);
  const left = useRef<string | null>(null);
  // The focus follows the page: to the choice that is made, and back to the entry it came from.
  useEffect(() => {
    const target = page ? '[aria-checked="true"]' : left.current && `[data-key="${left.current}"]`;
    if (target) list.current?.querySelector<HTMLElement>(target)?.focus();
    left.current = page;
  }, [page]);
  const change = (next: boolean, how?: string) => {
    // Escape goes back to the settings; there, the sheet closes.
    if (setting && how === "escape-key") {
      setPage(null);
      return;
    }
    if (next) setPage(null);
    left.current = null;
    onOpenChange(next);
  };
  return (
    <ChoiceSheet
      role="menu"
      open={open}
      onOpenChange={change}
      trigger={trigger}
      title={setting?.label ?? title}
      container={container}
      className={ON_PICTURE}
      data-testid={testId}
    >
      <div ref={list} className="flex flex-col">
        {setting ? (
          <>
            <button
              type="button"
              role="menuitem"
              className={cn(ON_PICTURE_CHOICE, "text-white/70")}
              onClick={() => setPage(null)}
            >
              <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden />
              {title}
            </button>
            {setting.choices.map((choice) => (
              <button
                key={choice.value}
                type="button"
                role="menuitemradio"
                aria-checked={choice.value === setting.value}
                className={ON_PICTURE_CHOICE}
                onClick={() => {
                  setting.onChange(choice.value);
                  change(false);
                }}
              >
                <Check
                  className={cn("size-5", choice.value !== setting.value && "invisible")}
                  aria-hidden
                />
                <span lang={choice.lang} className="min-w-0 flex-1 truncate">
                  {choice.label}
                </span>
              </button>
            ))}
          </>
        ) : (
          settings.map((entry) => (
            <button
              key={entry.key}
              data-key={entry.key}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              disabled={entry.disabled}
              className={ON_PICTURE_CHOICE}
              onClick={() => setPage(entry.key)}
            >
              <span className="flex-1">{entry.label}</span>
              <span className="max-w-40 truncate text-white/70">{chosenOf(entry)}</span>
              <ChevronRight className="size-5 text-white/70 rtl:-scale-x-100" aria-hidden />
            </button>
          ))
        )}
      </div>
    </ChoiceSheet>
  );
}
