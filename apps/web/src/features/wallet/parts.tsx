import { createLink } from "@tanstack/react-router";
import type { StateTone } from "@tokuly/core/wallet";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "#/lib/cn";

const LINK_VARIANTS = {
  primary: "sticker bg-brand text-on-brand",
  lime: "sticker bg-lime text-[#17122b]",
  secondary: "sticker bg-surface text-ink",
  ghost: "text-ink hover:bg-surface-2 active:bg-surface-3",
} as const;

const LINK_SIZES = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-14 px-7 text-lg",
} as const;

interface AnchorButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: keyof typeof LINK_VARIANTS;
  size?: keyof typeof LINK_SIZES;
  block?: boolean;
  icon?: ReactNode;
}

function AnchorButton({
  variant = "primary",
  size = "md",
  block,
  icon,
  className,
  children,
  ...props
}: AnchorButtonProps) {
  return (
    <a
      className={cn(
        "pressable inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold",
        LINK_VARIANTS[variant],
        LINK_SIZES[size],
        block && "w-full",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </a>
  );
}

/** A router link that looks like a `Button` (navigation is a link, not a click handler). */
export const LinkButton = createLink(AnchorButton);

const TONES = {
  neutral: "bg-surface-2 text-ink-soft",
  wait: "bg-sun text-[#17122b]",
  good: "bg-lime text-[#17122b]",
  info: "bg-sky text-[#17122b]",
  bad: "bg-danger text-[#17122b]",
} as const satisfies Record<StateTone, string>;

/** A state label (pending, paid, rejected…). The word carries the meaning; the colour only helps scanning. */
export function StatusChip({
  tone,
  children,
  className,
}: {
  tone: StateTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-black",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
