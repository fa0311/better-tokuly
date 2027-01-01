import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { PlainButton, type PlainButtonProps } from "./plain-button";
import { Spinner } from "./spinner";

const look = cva(
  "pressable inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-bold disabled:opacity-50 aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        /** The one main action on a screen. */
        primary: "sticker bg-brand text-on-brand",
        /** Celebratory / positive actions. */
        lime: "sticker bg-lime text-[#17122b]",
        /** Neutral actions next to a primary one. */
        secondary: "sticker bg-surface text-ink",
        /** Low-emphasis actions inside dense UI. */
        ghost: "border-[2.5px] border-transparent text-ink hover:bg-surface-2 active:bg-surface-3",
        danger: "sticker bg-danger text-[#17122b]",
      },
      size: {
        sm: "h-9 rounded-full px-4 text-sm",
        md: "h-11 rounded-full px-5 text-[15px]",
        lg: "h-14 rounded-full px-7 text-lg",
        icon: "size-11 rounded-full",
        "icon-sm": "size-9 rounded-full",
      },
      /** As wide as its place, with nothing beside it that could give way: long words take a second line. */
      block: { true: "w-full whitespace-normal" },
    },
    compoundVariants: [
      { block: true, size: "sm", class: "h-auto min-h-9 py-1.5" },
      { block: true, size: "md", class: "h-auto min-h-11 py-1.5" },
      { block: true, size: "lg", class: "h-auto min-h-14 py-2" },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** The look of a button, for a link that is one: what `block` says stands over what every button has. */
export const buttonLook = (of?: Parameters<typeof look>[0]) => cn(look(of));

/** A small button of a page's bar that is its icon alone while the bar is tight (`givesWords`, `useTightBar`). */
export const GIVES_WORDS =
  "group-data-tight/bar:w-9 group-data-tight/bar:gap-0 group-data-tight/bar:px-0 group-data-tight/bar:[&>[data-words]]:sr-only";

export interface ButtonProps extends PlainButtonProps, VariantProps<typeof look> {
  /**
   * `sending`, with a spinner: what this very button does is in flight. The spinner takes the icon's place; a button
   * without an icon shows it over its words, which keep their room.
   */
  loading?: boolean;
  /**
   * What it does is under way already, whoever began it: the same spinner, and it still takes a press, which
   * joins (another try of a read, `TryAgain`).
   */
  busy?: boolean;
  icon?: ReactNode;
  /**
   * In the bar of a page: where its words would leave the title too little room, the icon stands alone and
   * the words stay its name. The page's "new" button (`NewButton`, `NewLink`) does so without being asked.
   */
  givesWords?: boolean;
  /** After the words: a chevron when the button opens more. */
  trailing?: ReactNode;
  /**
   * Every text the button may carry while it is on screen (フォロー, フォロー中): it is as wide as the
   * widest of them from the start, so a press moves nothing beside it (`docs/develop/ui.md`).
   */
  labels?: readonly ButtonLabel[];
}

/** A text a button may carry, `opens` when a chevron follows it then. */
export type ButtonLabel = string | { text: string; opens: boolean };

export function Button({
  className,
  variant,
  size,
  block,
  sending,
  loading,
  busy = loading,
  icon,
  givesWords,
  trailing,
  labels,
  children,
  ...props
}: ButtonProps) {
  const overWords = busy && !icon;
  const mark = icon && busy ? <InPlace of={icon} /> : icon;
  const face = (
    <>
      {!block && mark}
      {overWords ? (
        <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
      ) : givesWords ? (
        <span data-words="">{children}</span>
      ) : block && mark ? (
        // Words on two lines are as wide as the button: an icon beside them would stand at its edge.
        <span className="min-w-0">
          <span className="me-2 inline-flex align-[-0.2em]">{mark}</span>
          {children}
        </span>
      ) : (
        children
      )}
      {trailing}
    </>
  );
  return (
    <PlainButton
      sending={loading || sending}
      className={cn(
        buttonLook({ variant, size, block }),
        givesWords && GIVES_WORDS,
        overWords && "relative",
        className,
      )}
      aria-busy={busy || undefined}
      {...props}
    >
      {labels ? (
        <span className="inline-grid min-w-0 justify-items-center">
          <span className="col-start-1 row-start-1 inline-flex min-w-0 items-center gap-2">
            {face}
          </span>
          {labels.map((label) => (
            <Room key={typeof label === "string" ? label : label.text} label={label} icon={icon} />
          ))}
        </span>
      ) : (
        face
      )}
      {overWords && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner className="size-4" />
        </span>
      )}
    </PlainButton>
  );
}

/** The spinner where the icon was, in the icon's own box. */
function InPlace({ of: icon }: { of: ReactNode }) {
  return (
    <span className="inline-grid place-items-center">
      <span className="invisible col-start-1 row-start-1 inline-flex">{icon}</span>
      <Spinner className="col-start-1 row-start-1 size-4" />
    </span>
  );
}

/**
 * The room one of a button's texts takes, without the text: it is generated content, so it is in no
 * search, no screen reader and no test. The icon and the chevron (1 rem and the gap) count too.
 */
function Room({ label, icon }: { label: ButtonLabel; icon: ReactNode }) {
  const { text, opens } = typeof label === "string" ? { text: label, opens: false } : label;
  return (
    <span
      aria-hidden
      data-label={text}
      className={cn(
        "invisible col-start-1 row-start-1 h-0 before:content-[attr(data-label)]",
        icon && "ps-6",
        opens && "pe-6",
      )}
    />
  );
}
