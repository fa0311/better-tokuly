import { arrivals, type Drawn, nextLayer } from "@tokuly/core/happenings";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { nameOf } from "#/components/identity";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { serverNow } from "../clock";
import { useActiveSos, useFriendsById, useNow } from "../data";
import { useMotion } from "../effects";
import { useHappenings } from "../happenings-store";
import { useMap } from "../map-view";
import { useMapUi } from "../ui-store";
import { HappeningsCanvas } from "./canvas";
import { useOpenHappening } from "./open";
import { useHappeningSources } from "./sources";

/**
 * What friends do, drawn on the map at their pin or at the place
 * (`@tokuly/core/happenings`): the engine's canvas for the eyes, a list of
 * buttons for the keyboard and a screen reader.
 */
export function HappeningsLayer() {
  return (
    <>
      <LayerSync />
      <LayerCanvas />
    </>
  );
}

function LayerCanvas() {
  const map = useMap();
  const viewerId = useMe()?.user?.id ?? "";
  const { data: sos } = useActiveSos();
  const { layer, playing, calm, focusedKey } = useHappenings();
  const motion = useMotion();
  const canvas = useRef<HappeningsCanvas | null>(null);
  const [drawn, setDrawn] = useState<readonly Drawn[]>([]);
  const openHappening = useOpenHappening();

  const open = (entry: Drawn) => {
    if (entry.more === 0) openHappening(entry.top);
    else
      useMapUi.getState().open({ kind: "happenings", ids: entry.things.map((thing) => thing.id) });
  };
  const onOpen = useRef(open);
  useLayoutEffect(() => {
    onOpen.current = open;
  });

  useLayoutEffect(() => {
    const instance = new HappeningsCanvas(map, {
      drawn: setDrawn,
      open: (entry) => onOpen.current(entry),
    });
    canvas.current = instance;
    return () => {
      instance.destroy();
      canvas.current = null;
    };
  }, [map]);

  useLayoutEffect(() => {
    canvas.current?.show({
      viewerId,
      shown: layer.shown,
      sosIds: new Set((sos?.friends ?? []).map((entry) => entry.user?.id ?? "")),
      playing,
      calm,
      motion,
      focusedKey,
    });
  }, [viewerId, layer, sos, playing, calm, motion, focusedKey]);

  // After what is shown: a pop needs its thing on the layer.
  useEffect(
    () =>
      useHappenings.subscribe((next, previous) => {
        if (next.layer !== previous.layer && !next.calm)
          canvas.current?.pop(arrivals(previous.layer, next.layer, serverNow()));
      }),
    [],
  );

  return <DrawnList drawn={drawn} onOpen={open} />;
}

/** What the canvas shows, for a keyboard and a screen reader. */
function DrawnList({ drawn, onOpen }: { drawn: readonly Drawn[]; onOpen(entry: Drawn): void }) {
  const { t } = useTranslation("map");
  return (
    <ul className="sr-only" aria-label={t("happenings.title")} data-testid="happenings-list">
      {drawn.map((entry) => (
        <li key={entry.key}>
          <button
            type="button"
            data-testid="happening"
            data-kind={entry.top.kind}
            data-form={entry.form}
            data-user-id={entry.top.user?.id}
            onClick={() => onOpen(entry)}
            onFocus={() => useHappenings.setState({ focusedKey: entry.key })}
            onBlur={() => useHappenings.setState({ focusedKey: null })}
          >
            {[
              nameOf({ user: entry.top.user }),
              t(`happenings.kinds.${entry.top.kind}`),
              entry.top.title,
              entry.more > 0 && t("happenings.more", { count: entry.more }),
            ]
              .filter(Boolean)
              .join(" · ")}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Keeps the layer in step with the pins, the friends and what the features tell. */
function LayerSync() {
  const viewerId = useMe()?.user?.id ?? "";
  const { happenings, withdrawn, viewerRooms } = useHappeningSources(viewerId);
  const pins = useLocations((state) => state.friends);
  const friends = useFriendsById();
  // Things run out and pins grow old by themselves.
  const tick = useNow(10_000);
  useLayoutEffect(() => {
    useHappenings.setState(({ layer }) => ({
      layer: nextLayer(layer, {
        viewerId,
        now: serverNow(),
        friendIds: new Set(Object.keys(friends)),
        pins,
        happenings,
        withdrawn,
        viewerRooms,
      }),
    }));
  }, [viewerId, happenings, withdrawn, viewerRooms, pins, friends, tick]);
  return null;
}
