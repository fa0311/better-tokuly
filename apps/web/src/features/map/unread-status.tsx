import { RotateCw } from "lucide-react";
import { useTranslation } from "#/lib/use-translation";
import { useMapReads } from "./data";
import { StatusChip } from "./status-chip";

/** On the map, which has no room for `NotRead`: a part of it was not read, and a tap reads it again. */
export function UnreadStatus() {
  const { t } = useTranslation("map");
  const missing = useMapReads().filter((read) => read.isLoadingError);
  if (missing.length === 0) return null;
  return (
    <StatusChip
      data-testid="map-unread"
      icon={<RotateCw className="size-4 shrink-0" />}
      label={t("unread")}
      onClick={() => {
        for (const read of missing) void read.refetch();
      }}
    />
  );
}
