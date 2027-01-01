import { ImageOff } from "lucide-react";
import { cn } from "#/lib/cn";

/**
 * Stands in the box of a picture that is gone or does not load, never the browser's own mark. The
 * box keeps its size, so nothing around it moves. A face falls back to its initial instead (`Avatar`).
 */
export function MissingPicture({
  label,
  mark = "size-1/3",
  className,
}: {
  /** What the picture was, where it said something. */
  label?: string;
  /** The size of the mark in the box. */
  mark?: string;
  className?: string;
}) {
  return (
    <span
      data-testid="missing-picture"
      {...(label && { role: "img", "aria-label": label })}
      title={label}
      className={cn("grid place-items-center text-ink-faint", className)}
    >
      <ImageOff className={mark} aria-hidden />
    </span>
  );
}
