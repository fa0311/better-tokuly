import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { happenedAt, happenedQuery, type Spot } from "@tokuly/core/happenings";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useServerNow } from "../data";
import { HappeningLines } from "../happenings/row";
import { useStanding } from "../happenings/standing";
import { SheetSection } from "../sheet";

const happeningClient = () => api().service(feed.HappeningService);

/**
 * What happened here: the viewer's friends' things and their own, as the server's list gives them
 * to this viewer (`@tokuly/core/happenings`). Nothing else says anything here, not even a number.
 */
export function HappenedHere({ spot }: { spot: Spot }) {
  const { t } = useTranslation("map");
  const now = useServerNow(60_000);
  const read = useQuery(happenedQuery(happeningClient, spot));
  const things = happenedAt(spot, read.data ?? [], useStanding(), now);
  return (
    <SheetSection title={t("actions.happened")}>
      <div data-testid="happened-here">
        {read.isPending ? (
          <div className="flex flex-col gap-1">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        ) : read.isLoadingError ? (
          <LoadFailed error={read.error} retry={() => void read.refetch()} namespace="map" />
        ) : things.length === 0 ? (
          <EmptyState compact emoji="🍃" title={t("spot.quiet")} body={t("spot.quietBody")} />
        ) : (
          <HappeningLines things={things} />
        )}
      </div>
    </SheetSection>
  );
}
