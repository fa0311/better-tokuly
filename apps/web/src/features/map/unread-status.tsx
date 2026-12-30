import { tryAgain } from "@tokuly/core/query";
import { RotateCw } from "lucide-react";
import { cn } from "#/lib/cn";
import { useOnline } from "#/lib/online";
import { useTranslation } from "#/lib/use-translation";
import { useMapReads } from "./data";
import { StatusChip } from "./status-chip";

/**
 * On the map, which has no room for `NotRead`: a part of it was not read, and a tap reads it again.
 * Not offline: the line under the map's title says that, and it is read again by itself.
 */
export function UnreadStatus() {
  const { t } = useTranslation("map");
  const missing = useMapReads().filter((read) => read.isLoadingError);
  const trying = missing.some((read) => read.isFetching);
  const online = useOnline();
  if (missing.length === 0 || !online) return null;
  return (
    <StatusChip
      data-testid="map-unread"
      icon={<RotateCw className={cn("size-4 shrink-0", trying && "animate-spin")} />}
      label={t("unread")}
      aria-busy={trying || undefined}
      onClick={() => tryAgain(missing)}
    />
  );
}
