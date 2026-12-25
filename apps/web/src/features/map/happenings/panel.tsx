import { useEffect, useState } from "react";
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
  const gone = things.length === 0;
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);
  return (
    <MapSheet
      title={t(isReplaying() ? "replay.things" : "happenings.title")}
      onClose={close}
      testId="happenings-panel"
    >
      <HappeningLines things={things} unseen={unseen} />
    </MapSheet>
  );
}
