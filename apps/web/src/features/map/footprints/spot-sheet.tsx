import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { UserRow } from "#/components/identity";
import { useTranslation } from "#/lib/use-translation";
import { useFriendsById, useFriendsKnown } from "../data";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";

/** Who knows a cell of turf: the few who know it best, each leading to their profile. */
export function TurfSheet({ spot }: { spot: TurfSpot }) {
  const { t } = useTranslation("map");
  const close = useMapUi((state) => state.close);
  const friends = useFriendsById();
  const known = useFriendsKnown();
  // Who stops being a friend meanwhile leaves this too.
  const named = spot.friends.filter(({ id }) => !known || friends[id]);
  return (
    <MapSheet
      testId="turf-sheet"
      title={t("turf.knows")}
      subtitle={spot.mine && named.length > 0 ? t("turf.mine") : undefined}
      leading={<span className="text-2xl">🗺️</span>}
      onClose={close}
    >
      {named.length === 0 && spot.mine && (
        <p className="py-4 text-center text-sm font-bold text-ink-soft">{t("turf.onlyMine")}</p>
      )}
      <ul className="space-y-1">
        {named.map((user) => (
          <li key={user.id}>
            <UserRow user={user} outlined className="min-h-14 px-2 py-1.5" />
          </li>
        ))}
      </ul>
      {spot.more > 0 && (
        <p className="px-2 pt-2 text-sm font-bold text-ink-soft">
          {t("turf.more", { count: spot.more })}
        </p>
      )}
    </MapSheet>
  );
}
