import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "#/lib/cn";
import { Spinner } from "./spinner";

/** The look of a button, for a link that is one. */
export const buttonLook = cva(
  "pressable inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-bold disabled:opacity-50",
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
        danger: "sticker bg-danger text-white",
      },
      size: {
        sm: "h-9 rounded-full px-4 text-sm",
        md: "h-11 rounded-full px-5 text-[15px]",
        lg: "h-14 rounded-full px-7 text-lg",
        icon: "size-11 rounded-full",
        "icon-sm": "size-9 rounded-full",
      },
      block: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** A small button of which a phone shows the icon only: the words stay its name (`iconOnPhone`). */
export const ICON_ON_PHONE = "max-sm:w-9 max-sm:gap-0 max-sm:px-0 [&>[data-words]]:max-sm:sr-only";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonLook> {
  /**
   * Shows a spinner and blocks clicks while an action is in flight. The spinner takes the icon's
   * place; a button without an icon shows it over its words, which keep their room.
   */
  loading?: boolean;
  /**
   * What it does is under way already, whoever began it: the same spinner, and it still takes a press, which
   * joins (another try of a read, `TryAgain`).
   */
  busy?: boolean;
  icon?: ReactNode;
  /**
   * Its words are seen from a tablet on; a phone shows the icon. For the bar of a page whose title they
   * would leave no room.
   */
  iconOnPhone?: boolean;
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
  loading,
  busy = loading,
  icon,
  iconOnPhone,
  trailing,
  labels,
  children,
  disabled,
  type,
  ...props
}: ButtonProps) {
  const overWords = busy && !icon;
  const face = (
    <>
      {icon && (busy ? <InPlace of={icon} /> : icon)}
      {overWords ? (
        <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
      ) : iconOnPhone ? (
        <span data-words="">{children}</span>
      ) : (
        children
      )}
      {trailing}
    </>
  );
  return (
    <button
      type={type ?? "button"}
      className={cn(
        buttonLook({ variant, size, block }),
        iconOnPhone && ICON_ON_PHONE,
        overWords && "relative",
        className,
      )}
      disabled={disabled || loading}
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
    </button>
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
