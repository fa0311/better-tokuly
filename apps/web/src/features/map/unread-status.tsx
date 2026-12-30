import { RotateCw } from "lucide-react";
import { cn } from "#/lib/cn";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";
import { useAnotherTry } from "./another-try";
import { useMapReads } from "./data";
import { StatusChip } from "./status-chip";

/**
 * On the map, which has no room for `NotRead`: a part of it was not read, and a tap reads it again.
 * Not offline: the line under the map's title says that, and it is read again by itself.
 */
export function UnreadStatus() {
  const { t } = useTranslation("map");
  const again = useAnotherTry(useMapReads());
  const missing = again.failed.some((read) => read.data === undefined);
  const online = useOnline();
  if (!missing || !online) return null;
  return (
    <StatusChip
      data-testid="map-unread"
      icon={<RotateCw className={cn("size-4 shrink-0", again.trying && "animate-spin")} />}
      label={t("unread")}
      aria-busy={again.trying || undefined}
      onClick={again.retry}
    />
  );
}
