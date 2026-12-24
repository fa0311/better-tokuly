import { useEffect } from "react";
import { useTranslation } from "#/lib/use-translation";
import { useHappenings } from "../happenings-store";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";
import { HappeningRow } from "./row";

/** Everything at one pin or place, when it is more than the one thing drawn there. */
export function HappeningsPanel({ ids }: { ids: readonly string[] }) {
  const { t } = useTranslation("map");
  const { close } = useMapUi();
  const shown = useHappenings((state) => state.layer.shown);
  // What left the layer (a pin that is no longer seen, a story taken back) leaves the list too.
  const things = shown.filter((thing) => ids.includes(thing.id));
  const gone = things.length === 0;
  useEffect(() => {
    if (gone) close();
  }, [gone, close]);
  return (
    <MapSheet title={t("happenings.title")} onClose={close} testId="happenings-panel">
      <ul className="flex flex-col gap-1">
        {things.map((thing) => (
          <HappeningRow key={thing.id} thing={thing} />
        ))}
      </ul>
    </MapSheet>
  );
}
