import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type CSSProperties, createContext, type ReactNode, type Ref, use, useRef } from "react";
import { PlainButton, type PlainButtonProps, useInFlight } from "#/components/ui/plain-button";
import { useOpenInRail, useRailEdges } from "#/components/ui/scroller";
import { cn } from "#/lib/cn";
import { STANDS_ON_TOP } from "#/lib/toast-room";

/**
 * How a chip of a filter looks, chosen or not: one look for `ChoiceChips` and for the rows that
 * need markup of their own. 44 px tall, as everything a finger taps.
 */
export const chipClass = (active: boolean): string =>
  cn(
    STANDS_ON_TOP,
    "inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-4 text-sm font-bold whitespace-nowrap transition-colors select-none",
    "outline-none focus-visible:ring-[3px] focus-visible:ring-brand/40",
    active
      ? "border-ink bg-brand text-on-brand"
      : "border-line bg-surface text-ink-soft hover:border-ink-faint",
  );

/** A chip that is pressed on and off by itself: one of several filters that may be on together. */
export function FilterChip({
  active,
  className,
  ...props
}: Omit<PlainButtonProps, "type" | "aria-pressed"> & { active: boolean }) {
  return (
    <PlainButton aria-pressed={active} className={cn(chipClass(active), className)} {...props} />
  );
}

/**
 * The row of several `FilterChip`s of one list, scrolling and fading as `ChoiceChips` does; where the
 * page is wide all of them are in sight. `content`: what tells one set of chips from another.
 */
export function FilterRow({
  label,
  content,
  className,
  children,
}: {
  label: string;
  content: string;
  className?: string;
  children: ReactNode;
}) {
  const row = useRef<HTMLFieldSetElement>(null);
  useRailEdges(row, content);
  return (
    <fieldset
      ref={row}
      className={cn(
        "rail-fade scrollbar-none flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain py-1 sm:flex-wrap",
        className,
      )}
    >
      <legend className="sr-only">{label}</legend>
      {children}
    </fieldset>
  );
}

type Value = string | number;

/**
 * One of a few, chosen (`undefined` while none is yet); `toggle` lets the chosen one be pressed
 * again to choose none.
 */
type Choosing<T extends Value> =
  | { toggle?: false; value: T | undefined; onChange(value: NoInfer<T>): void }
  | { toggle: true; value: T | undefined; onChange(value: NoInfer<T> | undefined): void };

interface GroupContext {
  value: Value | undefined;
  toggle: boolean;
  sending: boolean;
  clear(): void;
}

const Group = createContext<GroupContext | null>(null);

/**
 * One choice among a few, drawn as each screen needs (tiles, cards, swatches, marks): Base UI's
 * radio group under it, so it is one tab stop, the arrow keys move the choice and assistive
 * technology hears a radio group. Every choice inside is a `Choice`; anything else may sit
 * between them. `ChoiceChips` and `Segmented` are its two common looks.
 */
export function ChoiceGroup<T extends Value>({
  label,
  className,
  style,
  disabled,
  sending,
  children,
  ref,
  ...choosing
}: Choosing<T> & {
  /** What is being chosen, for assistive technology. */
  label: string;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  /** What was chosen is on its way: it takes no other choice meanwhile, and is not off (`Button`). */
  sending?: boolean;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}) {
  const inFlight = useInFlight(sending);
  const context: GroupContext = {
    sending: inFlight,
    value: choosing.value,
    toggle: Boolean(choosing.toggle),
    clear: () => {
      if (choosing.toggle) choosing.onChange(undefined);
    },
  };
  return (
    <Group value={context}>
      <RadioGroup
        ref={ref}
        aria-label={label}
        value={choosing.value ?? null}
        onValueChange={(next) => {
          if (next !== null) choosing.onChange(next as T);
        }}
        disabled={disabled}
        readOnly={inFlight}
        className={className}
        style={style}
      >
        {children}
      </RadioGroup>
    </Group>
  );
}

/**
 * One choice of a `ChoiceGroup`. `className` may depend on whether it is chosen. A choice
 * without words of its own (an icon, a swatch) takes `aria-label`.
 */
export function Choice<T extends Value>({
  value,
  className,
  style,
  disabled,
  children,
  ...rest
}: {
  value: T;
  className?: string | ((checked: boolean) => string);
  style?: CSSProperties;
  disabled?: boolean;
  children?: ReactNode;
  "aria-label"?: string;
  "aria-busy"?: boolean;
  title?: string;
  "data-testid"?: string;
}) {
  const group = use(Group);
  return (
    <Radio.Root
      value={value}
      disabled={disabled}
      // A button, as Base UI's drawer leaves buttons out of a swipe: a choice in a sheet stays
      // a tap, not the start of dragging the sheet.
      nativeButton
      render={<button type="button" />}
      className={(state) =>
        cn(
          "cursor-pointer outline-none select-none focus-visible:ring-[3px] focus-visible:ring-brand/40 data-[disabled]:cursor-default",
          typeof className === "function" ? className(state.checked) : className,
        )
      }
      style={style}
      // Pressed again while chosen: a group that toggles chooses none.
      onClick={() => {
        if (group?.toggle && !group.sending && group.value === value) group.clear();
      }}
      {...rest}
    >
      {children}
    </Radio.Root>
  );
}

/**
 * One choice among a few, as chips; the chosen one has the brand's colour. For a sort, a filter
 * of one list or a value in a form; a switch between views is `Tabs`. The chips stay in one row that
 * scrolls sideways where they do not fit, fading where there are more, the chosen one in view: a list begins at the same height in
 * every language. A form shows all there is to choose with `wrap`. The app has the same component.
 */
export function ChoiceChips<T extends Value>({
  options,
  label,
  className,
  wrap,
  ...choosing
}: Choosing<T> & {
  options: readonly {
    value: T;
    label: ReactNode;
    /** A small count of what waits behind the choice, on the chip's corner: it comes and goes without moving a chip. */
    badge?: number;
    "aria-label"?: string;
  }[];
  /** What is being chosen, for assistive technology. */
  label: string;
  className?: string;
  /** All of them in view, on more rows where one is too narrow: a value in a form. */
  wrap?: boolean;
}) {
  const row = useRef<HTMLDivElement>(null);
  const value = choosing.value;
  useOpenInRail(row, '[aria-checked="true"]', String(value));
  useRailEdges(row, options.map((option) => option.value).join());
  return (
    <ChoiceGroup
      {...choosing}
      ref={row}
      label={label}
      className={cn(
        "flex gap-2", // The room above is for the counts, which a row that scrolls would cut.
        wrap ? "flex-wrap" : "rail-fade scrollbar-none -mt-1 overflow-x-auto pt-1",
        className,
      )}
    >
      {options.map((option) => (
        <Choice
          key={String(option.value)}
          value={option.value}
          aria-label={option["aria-label"]}
          className={(checked) => cn("relative", chipClass(checked))}
        >
          {option.label}
          {option.badge ? (
            <span className="absolute -top-1 -right-0.5 min-w-4 rounded-full bg-pink px-1 text-center text-[10px] leading-4 font-black text-[#17122b] tabular-nums">
              {option.badge}
            </span>
          ) : null}
        </Choice>
      ))}
    </ChoiceGroup>
  );
}

/**
 * A row of a few choices where exactly one is on, as a pill: settings of a form, a tool, a
 * mode. Switching between views of a page is `Tabs`. `dark` is for the camera's black frame.
 */
export function Segmented<T extends Value>({
  options,
  value,
  onChange,
  label,
  className,
  disabled,
  sending,
  dark,
}: {
  options: readonly {
    value: T;
    label: ReactNode;
    "aria-label"?: string;
    title?: string;
    disabled?: boolean;
  }[];
  value: T;
  onChange(value: NoInfer<T>): void;
  label: string;
  className?: string;
  disabled?: boolean;
  /** What was chosen is on its way: it takes no other choice meanwhile, and is not off (`Button`). */
  sending?: boolean;
  dark?: boolean;
}) {
  return (
    <ChoiceGroup
      label={label}
      value={value}
      onChange={onChange}
      disabled={disabled}
      sending={sending}
      className={cn(
        "inline-flex max-w-full gap-1 rounded-full p-1",
        dark ? "bg-black/55" : "bg-surface-2",
        className,
      )}
    >
      {options.map((option) => (
        <Choice
          key={String(option.value)}
          value={option.value}
          disabled={option.disabled}
          aria-label={option["aria-label"]}
          title={option.title}
          className={(checked) =>
            cn(
              "flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold whitespace-nowrap transition-colors data-[disabled]:opacity-40 data-[readonly]:opacity-40",
              dark
                ? checked
                  ? "bg-white text-black"
                  : "text-white"
                : checked
                  ? "sticker-sm bg-surface text-ink"
                  : "text-ink-soft hover:text-ink",
            )
          }
        >
          {option.label}
        </Choice>
      ))}
    </ChoiceGroup>
  );
}
