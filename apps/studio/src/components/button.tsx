import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "#/lib/cn";

const VARIANTS = {
  primary: "sticker bg-brand text-on-brand",
  secondary: "sticker bg-surface text-ink",
  danger: "sticker bg-danger text-white",
  live: "sticker bg-live text-white",
  ghost: "text-ink-soft hover:bg-surface-2 hover:text-ink",
} as const;

const SIZES = {
  md: "h-11 px-5 text-[15px] [&>svg]:size-4",
  sm: "h-9 px-3.5 text-sm [&>svg]:size-4",
} as const;

export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading,
  busy = loading,
  disabled,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: ReactNode;
  loading?: boolean;
  /** At work, and still takes a press: another try joins the one on its way. Follows `loading`. */
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={busy || undefined}
      className={cn(
        "pressable relative inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-black disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {/* It keeps its width: the spinner is where the icon was, or over the words. */}
      {icon && (busy ? <Loader2 className="animate-spin" /> : icon)}
      {busy && !icon ? (
        <>
          <Loader2 className="absolute animate-spin" />
          <span className="opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

/** A round button with only an icon; `label` names it for screen readers and as a tooltip. */
export function IconButton({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3 hover:text-ink disabled:opacity-40 [&>svg]:size-4",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
