import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

const TONES = {
  info: { look: "bg-surface-2 text-ink-soft", icon: <Info /> },
  good: { look: "bg-brand-soft text-ink", icon: <Info /> },
  warn: { look: "bg-sun text-[#17122b]", icon: <TriangleAlert /> },
  danger: { look: "bg-danger/10 text-danger", icon: <CircleAlert /> },
} as const;

/**
 * A boxed remark in a page, that stays: `info` explains, `good` says what is in force or waits for the
 * person, `warn` what to be careful with, `danger` what went wrong. What was just done is a toast.
 */
export function Notice({
  tone = "info",
  icon = TONES[tone].icon,
  title,
  children,
  action,
  role,
  className,
  "data-testid": testId,
}: {
  tone?: keyof typeof TONES;
  /** Its tone's own when left out; `null` for none. */
  icon?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  /** What can be done about it: at its end, or under it where there is no room. */
  action?: ReactNode;
  /** `alert` when it comes up while the page is open. */
  role?: "alert" | "status";
  className?: string;
  "data-testid"?: string;
}) {
  return (
    <div
      role={role}
      data-testid={testId}
      className={cn(
        "flex gap-2.5 rounded-2xl px-3.5 py-3 text-sm leading-relaxed font-bold",
        TONES[tone].look,
        className,
      )}
    >
      {icon && <span className="mt-0.5 shrink-0 [&>svg]:size-4">{icon}</span>}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-[1_1_12rem] break-words">
          {title && <p className="font-black">{title}</p>}
          {children}
        </div>
        {action}
      </div>
    </div>
  );
}
