import { useQuery } from "@tanstack/react-query";
import { feed, notes } from "@tokuly/api";
import { happenedAt, happenedQuery, type Spot } from "@tokuly/core/happenings";
import { storyQueries } from "@tokuly/core/stories";
import { LoadFailed } from "#/components/ui/load-failed";
import { Skeleton } from "#/components/ui/page";
import { useFriendStreams } from "#/features/live";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useNow } from "../data";
import { HappeningRow } from "../happenings/row";
import { SheetEmpty, SheetSection } from "../sheet";

const happeningClient = () => api().service(feed.HappeningService);
const storyClient = () => api().service(notes.StoryService);

/**
 * What happened here: the viewer's friends' things and their own, as the server's list gives them
 * to this viewer (`@tokuly/core/happenings`). Nothing else says anything here, not even a number.
 */
export function HappenedHere({ spot }: { spot: Spot }) {
  const { t } = useTranslation("map");
  const viewerId = useMe()?.user?.id ?? "";
  const now = useNow(60_000);
  const read = useQuery(happenedQuery(happeningClient, spot));
  const streams = useFriendStreams();
  const stories = useQuery(storyQueries.tray(storyClient));
  const things = happenedAt(
    spot,
    read.data ?? [],
    { viewerId, streams: streams.data ?? [], reels: stories.data ?? [] },
    now,
  );
  return (
    <SheetSection title={t("actions.happened")}>
      <div data-testid="happened-here">
        {read.isPending ? (
          <div className="flex flex-col gap-1">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        ) : read.isError && !read.data ? (
          <LoadFailed error={read.error} retry={() => void read.refetch()} namespace="map" />
        ) : things.length === 0 ? (
          <SheetEmpty emoji="🍃" title={t("spot.quiet")} body={t("spot.quietBody")} />
        ) : (
          <ul className="flex flex-col gap-1">
            {things.map((thing) => (
              <HappeningRow key={thing.id} thing={thing} />
            ))}
          </ul>
        )}
      </div>
    </SheetSection>
  );
}
