import { NO_HAPPENINGS } from "@tokuly/core/happenings";
import { useEffect, useState } from "react";
import { Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { markOpened, useHappenings, useShown } from "../happenings-store";
import { isReplaying } from "../replay-store";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";
import { HappeningLines } from "./row";

/** Everything at one pin or place, when it is more than the one thing drawn there. */
export function HappeningsPanel({ ids }: { ids: readonly string[] }) {
  const { t } = useTranslation("map");
  const { close } = useMapUi();
  // What was new as the list opened stays marked while it is read; on the map it no longer is.
  const [unseen] = useState(() => (isReplaying() ? undefined : useHappenings.getState().unseen));
  useEffect(() => markOpened(ids), [ids]);
  const shown = useShown();
  // What left the layer (a pin that is no longer seen, a story taken back) leaves the list too.
  const things = shown.filter((thing) => ids.includes(thing.id));
  // A map that has just come (back) has read nothing yet: that is not "all of it is gone".
  const known = useHappenings(({ layer }) => layer !== NO_HAPPENINGS) || isReplaying();
  const gone = known && things.length === 0;
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);
  return (
    <MapSheet
      title={t(isReplaying() ? "replay.things" : "happenings.title")}
      onClose={close}
      testId="happenings-panel"
    >
      {known ? (
        <HappeningLines things={things} unseen={unseen} />
      ) : (
        <div className="flex flex-col gap-1">
          {ids.map((id) => (
            <Skeleton key={id} className="h-14" />
          ))}
        </div>
      )}
    </MapSheet>
  );
}
