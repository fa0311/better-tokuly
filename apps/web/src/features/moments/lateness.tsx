import type { moments } from "@tokuly/api";
import { latenessText } from "@tokuly/core/moments";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** Whether a moment was taken in time, or how late: bright in time, quiet when late. */
export function Lateness({ moment }: { moment: moments.Moment }) {
  const { i18n } = useTranslation("moments");
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-black",
        Number(moment.lateSeconds) > 0 ? "bg-surface-2 text-ink-soft" : "bg-lime text-[#17122b]",
      )}
      data-testid="moment-lateness"
    >
      {latenessText(i18n, moment.lateSeconds)}
    </span>
  );
}
