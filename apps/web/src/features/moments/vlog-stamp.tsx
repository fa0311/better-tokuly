import type { moments } from "@tokuly/api";
import { vlogStamp } from "@tokuly/core/moments";
import { MapPin } from "lucide-react";
import { useTranslation } from "#/lib/use-translation";

/**
 * When a vlog was filmed, and where, large on its film. It is as high whatever stands in it, and as large as the
 * `@container` it lies in allows, so nothing moves as clips follow each other. What holds it gives it its scrim.
 */
export function VlogStamp({ vlog }: { vlog: moments.Vlog }) {
  const { i18n } = useTranslation("moments");
  const { day, time, place } = vlogStamp(vlog, i18n.language);
  return (
    <div className="text-sm font-bold text-white" data-testid="vlog-stamp">
      <p className="truncate">{day}</p>
      <p className="text-[min(16cqw,4.5rem)] leading-none font-black whitespace-nowrap tabular-nums">
        {time}
      </p>
      <p className="mt-1 flex h-[1lh] items-center gap-1">
        {place && (
          <>
            <MapPin className="size-4 shrink-0" />
            <span className="truncate">{place}</span>
          </>
        )}
      </p>
    </div>
  );
}
