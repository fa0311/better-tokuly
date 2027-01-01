import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { useCoveredInset } from "./sheet";

/** A status that needs more than a few words (an SOS, sharing): almost as wide as the line, so that the next one looks in. */
export const STATUS_CARD =
  "pointer-events-auto flex w-[calc(100%-1.5rem)] max-w-md shrink-0 items-center gap-3 rounded-2xl px-4 text-left";

/** A status of a few words in the map's status line; a tap opens what it is about. */
export function StatusChip({
  icon,
  label,
  tone = "plain",
  onClick,
  ...data
}: {
  icon: ReactNode;
  label: string;
  /** `strong`: it changes what friends see. */
  tone?: "plain" | "strong";
  onClick(): void;
  "data-testid": string;
  "data-mode"?: string;
  "aria-busy"?: boolean;
}) {
  const covers = useCoveredInset<HTMLButtonElement>("piece");
  return (
    <button
      ref={covers}
      type="button"
      onClick={onClick}
      className={cn(
        "sticker-sm pressable pointer-events-auto flex h-11 max-w-72 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-black",
        tone === "strong" ? "bg-ink text-surface" : "glass",
      )}
      {...data}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}
