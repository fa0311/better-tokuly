import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type Middle, meetPlanPath, placesAround, proposals } from "@tokuly/core/meet";
import { ChevronRight } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { LoadFailed } from "#/components/ui/load-failed";
import { OfflineInstead } from "#/components/ui/offline-line";
import { Skeleton } from "#/components/ui/page";
import { linkTo } from "#/features/engagement";
import { useFormatDistance } from "#/features/settings/preferences";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { placeClient, useFriendsById, useFriendsKnown } from "../data";
import { Mark } from "../linked-point";
import { RouteLine } from "../map-view";
import { MapSheet, SheetEmpty } from "../sheet";
import { useMapUi } from "../ui-store";

/**
 * The places around the fair middle, nearest first, each the start of a plan with the friends who
 * were picked. The map shows everybody's way to the middle while it is open.
 */
export function MeetSheet({ middle }: { middle: Middle }) {
  const { t } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const myId = useMe()?.user?.id;
  const close = useMapUi((state) => state.close);
  const friends = useFriendsById();
  const known = useFriendsKnown();
  const pins = useLocations((state) => state.friends);
  const read = useQuery(placesAround(placeClient, middle));
  const places = proposals(read.data?.results ?? [], middle, myId);

  // Somebody whose place the viewer may not see any more leaves nothing of it on the map.
  const gone = known && middle.userIds.some((id) => !friends[id] || !pins[id]?.position);
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);

  return (
    <MapSheet
      testId="meet-sheet"
      tall
      leading={<span className="text-2xl">🎯</span>}
      title={t("meet.places")}
      subtitle={<OfflineInstead>{t("meet.fair")}</OfflineInstead>}
      onClose={close}
    >
      {middle.points.map((point, index) => (
        <RouteLine key={index} id={`meet-${index}`} points={[point, middle.at]} dashed />
      ))}
      <Mark at={middle.at} icon="🎯" />
      {places.map(({ placeId, location, emoji }) => (
        <Mark key={placeId} at={location} icon={emoji} />
      ))}
      {read.isPending ? (
        <div className="flex flex-col gap-1">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : read.isLoadingError ? (
        <LoadFailed
          error={read.error}
          retry={() => void read.refetch()}
          namespace="places"
          data-testid="meet-failed"
        />
      ) : (
        <>
          {places.length === 0 && <SheetEmpty emoji="🍃" title={t("meet.empty")} />}
          <ul>
            {places.map((place) => (
              <li key={place.placeId}>
                <Row
                  testId="meet-place"
                  to={meetPlanPath(middle.userIds, place)}
                  emoji={place.emoji}
                  title={place.name}
                  line={[
                    t("meet.fromMiddle", { distance: formatDistance(place.fromMiddle) }),
                    place.address,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      {!read.isPending && (
        <Row
          testId="meet-without-place"
          to={meetPlanPath(middle.userIds)}
          emoji="🗓️"
          title={t("meet.withoutPlace")}
          line={t("meet.withoutPlaceHint")}
        />
      )}
    </MapSheet>
  );
}

function Row({
  to,
  emoji,
  title,
  line,
  testId,
}: {
  to: string;
  emoji: ReactNode;
  title: string;
  line: string;
  testId: string;
}) {
  return (
    <Link
      {...linkTo(to)}
      data-testid={testId}
      className="flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 hover:bg-surface-2"
    >
      <span className="text-xl" aria-hidden>
        {emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{title}</span>
        <span className="block truncate text-xs text-ink-soft">{line}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-ink-faint" aria-hidden />
    </Link>
  );
}
