import { useQuery, useQueryClient } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import {
  agoText,
  arrivals,
  type Drawn,
  mapLookQuery,
  mayTakeOff,
  nextLayer,
  pinnedChanged,
  pinnedReader,
  unseenOf,
} from "@tokuly/core/happenings";
import { sosUserIds } from "@tokuly/core/map";
import { serverNow } from "@tokuly/core/server/clock";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { useActiveSos, useFriendsById, useServerNow } from "../data";
import { useMotion } from "../effects";
import { useHappenings, useShown } from "../happenings-store";
import { useMap } from "../map-view";
import { useSharingState } from "../own-location";
import { isReplaying, useReplay, useReplaying } from "../replay-store";
import { useMapUi } from "../ui-store";
import { HappeningsCanvas } from "./canvas";
import { Flights } from "./flights";
import { Glow } from "./glow";
import { useOpenHappening } from "./open";
import { RecapLayer } from "./recap";
import { ReplayLayer } from "./replay";
import { useHappeningSources } from "./sources";
import { useUntil } from "./until";

/** With the library of the cells: for who shares their position from here. */
const EchoWatch = onDemand(
  () => import("./echo").then((module) => module.EchoWatch),
  "nothing",
  "nothing",
);

/** In a replay nothing is new. */
const NOTHING_NEW: ReadonlySet<string> = new Set();

/**
 * What friends do, drawn on the map at their pin or at the place
 * (`@tokuly/core/happenings`): the engine's canvas for the eyes, a list of
 * buttons for the keyboard and a screen reader.
 */
export function HappeningsLayer() {
  const sharing = useSharingState() === "sharing";
  return (
    <>
      <LayerSync />
      <UnseenSync />
      {sharing && <EchoWatch />}
      <Glow />
      <Flights />
      <LayerCanvas />
      <RecapLayer />
      <ReplayLayer />
    </>
  );
}

function LayerCanvas() {
  const map = useMap();
  const viewerId = useMe()?.user?.id ?? "";
  const { data: sos } = useActiveSos();
  const { playing, calm, focusedKey, unseen: isNew, echo } = useHappenings();
  const { t } = useTranslation("map");
  const shown = useShown();
  const unseen = useReplaying() ? NOTHING_NEW : isNew;
  const motion = useMotion();
  const until = useUntil();
  const ago = echo ? agoText(t, echo.ago) : "";
  const insets = useMapUi((state) => state.insets);
  const covered = useMemo(
    () =>
      Object.values(insets)
        .filter(({ side }) => side === "tabs" || side === "piece")
        .map(({ size, top, right }) => ({ top, right, bottom: size })),
    [insets],
  );
  const canvas = useRef<HappeningsCanvas | null>(null);
  const [drawn, setDrawn] = useState<readonly Drawn[]>([]);
  const openHappening = useOpenHappening();

  const open = (entry: Drawn) => {
    // What of the viewer's is no post opens as the list too: it can be taken off the map there.
    if (entry.more === 0 && (entry.top.post || !mayTakeOff(entry.top, viewerId))) {
      // A bubble of the map takes the place of what was open; a line of a list opens on top of it.
      useMapUi.getState().close();
      openHappening(entry.top);
    } else
      useMapUi.getState().open({ kind: "happenings", ids: entry.things.map((thing) => thing.id) });
  };
  const onOpen = useRef(open);
  useLayoutEffect(() => {
    onOpen.current = open;
  });

  useLayoutEffect(() => {
    const instance = new HappeningsCanvas(map, {
      drawn: (now) => {
        setDrawn(now);
        useHappenings.setState({
          echoDrawn: now.find(({ form }) => form === "echo")?.top.id ?? null,
        });
      },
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
      shown,
      sosIds: sosUserIds(sos),
      playing,
      covered,
      calm,
      motion,
      focusedKey,
      unseen,
      echo: echo && { thing: echo.thing, ago },
      until,
    });
  }, [viewerId, shown, sos, playing, covered, calm, motion, focusedKey, unseen, echo, ago, until]);

  // After what is shown: a pop needs its thing on the layer.
  useEffect(() => {
    const offLive = useHappenings.subscribe((next, previous) => {
      if (next.layer !== previous.layer && !next.calm && !isReplaying())
        canvas.current?.pop(arrivals(previous.layer, next.layer, serverNow()));
    });
    const offReplay = useReplay.subscribe(({ passed }, previous) => {
      if (passed !== previous.passed && !useHappenings.getState().calm) canvas.current?.pop(passed);
    });
    return () => {
      offLive();
      offReplay();
    };
  }, []);

  return <DrawnList drawn={drawn} ago={ago} onOpen={open} />;
}

/** What the canvas shows, for a keyboard and a screen reader. */
function DrawnList({
  drawn,
  ago,
  onOpen,
}: {
  drawn: readonly Drawn[];
  /** How long ago what echoes was. */
  ago: string;
  onOpen(entry: Drawn): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const until = useUntil();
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
            data-unseen={entry.unseen}
            onClick={() => onOpen(entry)}
            onFocus={() => useHappenings.setState({ focusedKey: entry.key })}
            onBlur={() => useHappenings.setState({ focusedKey: null })}
          >
            {[
              entry.unseen && t("happenings.unseen"),
              entry.top.user && nameOf({ user: entry.top.user }),
              entry.form === "echo"
                ? ago
                : (entry.top.called ?? t(`happenings.kinds.${entry.top.kind}`)),
              entry.top.title,
              until(entry.top),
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

/** Keeps in step what is new to the viewer; the map being open is what counts as looking. */
function UnseenSync() {
  const viewerId = useMe()?.user?.id ?? "";
  const layer = useHappenings((state) => state.layer);
  const opened = useHappenings((state) => state.opened);
  // A replay is no look at what goes on now.
  const enabled = !useReplaying();
  const { data: look } = useQuery({
    ...mapLookQuery(() => api().service(feed.HappeningService)),
    enabled,
  });
  useLayoutEffect(() => {
    useHappenings.setState(({ unseen }) => ({
      unseen: unseenOf(layer.shown, viewerId, look, opened, unseen),
    }));
  }, [layer, viewerId, look, opened]);
  return null;
}

/** Keeps the layer in step with the pins, the friends and what the features tell. */
function LayerSync() {
  const viewerId = useMe()?.user?.id ?? "";
  const queryClient = useQueryClient();
  const { happenings, rooms } = useHappeningSources(viewerId);
  const pins = useLocations((state) => state.friends);
  const friends = useFriendsById();
  // Things run out and pins grow old by themselves.
  const tick = useServerNow(10_000);
  useLayoutEffect(() => {
    useHappenings.setState(({ layer }) => ({
      layer: nextLayer(layer, {
        viewerId,
        now: serverNow(),
        friendIds: new Set(Object.keys(friends)),
        pins,
        happenings,
        rooms,
      }),
    }));
  }, [viewerId, happenings, rooms, pins, friends, tick]);
  // What the server gives of friends goes by who is seen: with that changed, it is asked again.
  useEffect(() => {
    const reader = pinnedReader(queryClient);
    const off = useHappenings.subscribe((next, previous) => {
      if (next.layer !== previous.layer && pinnedChanged(previous.layer, next.layer))
        reader.changed();
    });
    return () => {
      off();
      reader.stop();
    };
  }, [queryClient]);
  return null;
}
