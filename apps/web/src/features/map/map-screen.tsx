import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { common, geo } from "@tokuly/api";
import {
  distanceTo,
  fanOffset,
  ghostRuleFor,
  ghostSummary,
  hereOnMap,
  isBlurred,
  type MapSubject,
  openStack,
  pinStacks,
  pinState,
  type ScreenPin,
  type StackPin,
  screenStacks,
  seeEachOther,
  sosUserIds,
} from "@tokuly/core/map";
import type { MapPanelId } from "@tokuly/core/navigation";
import { mayNamePlace } from "@tokuly/core/places";
import { readStorage } from "@tokuly/core/stored";
import {
  BellRing,
  Compass,
  Ghost,
  Hexagon,
  History,
  Link2,
  LocateFixed,
  Minus,
  MoreHorizontal,
  Navigation,
  Plus,
  Search,
  Sparkles,
  Target,
  UserRound,
  Users,
} from "lucide-react";
import { type ReactNode, Suspense, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import * as v from "valibot";
import { NotificationsBell } from "#/components/notifications-bell";
import { onDemand } from "#/components/on-demand";
import { SectionSwitcher } from "#/components/section-switcher";
import { Avatar } from "#/components/ui/avatar";
import { Held } from "#/components/ui/held";
import { Menu } from "#/components/ui/menu";
import { OfflineInstead } from "#/components/ui/offline-line";
import { NothingStrip } from "#/features/create/nothing";
import { useCreateSubject } from "#/features/create/store";
import { openQuickSearch } from "#/features/search";
import { useFormatDistance } from "#/features/settings/preferences";
import { cn } from "#/lib/cn";
import { browserFamily } from "#/lib/permissions";
import { useStandsOnBottom, useUrgent } from "#/lib/toast-room";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { useShakeToBump } from "./bump";
import { AIMED, onMoveStart, takeAim, useFlyTo, useFlyToUser } from "./camera";
import {
  placeClient,
  useActiveSos,
  useFriendName,
  useFriendsById,
  useFriendsKnown,
  useGatherings,
  useGhostExpiryRefetch,
  useGhostSettings,
  useMapSync,
  useNow,
} from "./data";
import { EffectsLayer } from "./effects-layer";
import { MapFrame } from "./frame";
import { FriendListPanel } from "./friend-list";
import { FriendSheet } from "./friend-sheet";
import { GatheringSheet } from "./gathering-sheet";
import { GhostIndicator, GhostPanel } from "./ghost";
import { useHappenings } from "./happenings-store";
import { LAST_VIEW_KEY } from "./last-view";
import { LinkedPointMarker } from "./linked-point";
import { LocationAppCard } from "./location-app-card";
import { DEFAULT_CENTER, fitMapToPoints, MapPin, MapView, useMap } from "./map-view";
import { MeSheet } from "./me-sheet";
import { endMeet, isMeeting, pickToMeet, startMeet, useMeet, useMeeting } from "./meet-store";
import { useAwaitsOwn, useSharing, useSharingState, useUndeliveredBody } from "./own-location";
import {
  ApproximateAreas,
  ClusterMarker,
  FriendMarker,
  GatheringMarker,
  useMapValue,
} from "./pins";
import { PressedPoint } from "./pressed-point";
import { endReplay, isLivePanel, startReplay, useReplay, useReplaying } from "./replay-store";
import { SafetyPanel, SosBanners } from "./safety";
import { SharesPanel } from "./shares";
import { useCoveredInset, useIsWide } from "./sheet";
import { StoryPanel } from "./stories";
import { OpenSubject } from "./subject";
import { TripChips, TripLayer, TripsPanel } from "./trips";
import { setTurf, useTurf, useTurfShown } from "./turf-store";
import { type Panel, useFocusedUserId, useMapUi } from "./ui-store";

// What friends do in every feature: their own data and pictures, not in the map's first download.
// Its lists are read after the map is there: its place is held for as long.
const DayRow = onDemand(() => import("./day-row").then((module) => module.DayRow));
const HappeningsLayer = onDemand(() =>
  import("./happenings").then((module) => module.HappeningsLayer),
);
const HappeningsPanel = onDemand(
  () => import("./happenings").then((module) => module.HappeningsPanel),
  "toast",
  "nothing",
);
const PostCard = onDemand(
  () => import("./happenings").then((module) => module.PostCard),
  "toast",
  "nothing",
);
const RecapSheet = onDemand(
  () => import("./happenings").then((module) => module.RecapSheet),
  "toast",
  "nothing",
);

// Meeting halfway: the bar that picks who, and the places in the middle.
const MeetBar = onDemand(
  () => import("./meet").then((module) => module.MeetBar),
  "toast",
  "nothing",
);
const MeetSheet = onDemand(
  () => import("./meet").then((module) => module.MeetSheet),
  "toast",
  "nothing",
);

// A place or a point of the map, with the places feature behind them: with the first one opened.
const PlaceSheet = onDemand(
  () => import("./spot").then((module) => module.PlaceSheet),
  "toast",
  "nothing",
);
const PointSheet = onDemand(
  () => import("./spot").then((module) => module.PointSheet),
  "toast",
  "nothing",
);

// The card of a flag, with the plans or the community behind it: with the first one opened.
const FlagSheet = onDemand(
  () => import("./flag").then((module) => module.FlagSheet),
  "toast",
  "nothing",
);
// Turf, with the hexagons' library behind it: once it is switched on.
const TurfLayer = onDemand(() => import("./turf").then((module) => module.TurfLayer));
const TurfSheet = onDemand(
  () => import("./turf").then((module) => module.TurfSheet),
  "toast",
  "nothing",
);
const DropSheet = onDemand(
  () => import("./drops").then((module) => module.DropSheet),
  "toast",
  "nothing",
);
const PlacesLayer = onDemand(() => import("./spot").then((module) => module.PlacesLayer));

/** A stack drawn on the map, and the zoom at which its pins part (`Infinity`: not by zooming). */
interface Stack {
  ids: string[];
  partsAt: number;
}

/**
 * The stacks to draw. Flat, by distance on the map (supercluster). Pitched,
 * the far side is drawn closer together than the ground is: then by the
 * drawn points, with the zoom at which a stack parts only where it is also a
 * stack on the ground.
 */
function stacksOf(pins: StackPin[], drawn: ScreenPin[], zoom: number, pitch: number): Stack[] {
  const ground = pinStacks(pins, zoom);
  if (pitch === 0) return ground.map(({ ids, partsAt }) => ({ ids, partsAt }));
  return screenStacks(drawn).map((ids) => ({
    ids,
    partsAt:
      ground.find((stack) => stack.ids.join() === ids.join())?.partsAt ?? Number.POSITIVE_INFINITY,
  }));
}

/** Pins this far outside the screen are still drawn, so they are there when the map pans. */
const OFFSCREEN_MARGIN = 160;
/** How often, at most, the pins are laid out again while the map moves. */
const LAYOUT_EVERY_MS = 120;
/** A crowd up to this size fans out on tap; a bigger one zooms in instead. */
const FAN_LIMIT = 8;
/** Names appear under pins from this zoom. */
const NAME_ZOOM = 13;
/** Goes with a move that keeps the map where it is and only counts more or less of it as covered. */
const ONLY_COVERED = { ...AIMED, onlyCovered: true } as const;
/** Space the phone's floating tab bar takes at the bottom of the map. */
const TAB_BAR = 84;

interface SavedView {
  center: [number, number];
  zoom: number;
  /** False on a first visit, when the view is only a placeholder until we know where the user is. */
  remembered: boolean;
}

function loadSavedView(): SavedView {
  const saved = readStorage(() => window.localStorage, LAST_VIEW_KEY, SavedViewSchema);
  return saved
    ? { ...saved, remembered: true }
    : { center: DEFAULT_CENTER, zoom: 11, remembered: false };
}

const SavedViewSchema = v.object({
  center: v.tuple([v.number(), v.number()]),
  zoom: v.number(),
});

/**
 * The home screen: the live friend map with its floating chrome.
 * `subject` is what the address is about (`mapSubject`): it is opened once, and
 * `onSubjectTaken` says so. `panel` opens a panel by its address (`/map?panel=ghost`).
 */
export function MapScreen({
  subject,
  onSubjectTaken,
  panel,
  day,
}: {
  subject: MapSubject | null;
  onSubjectTaken(): Promise<void>;
  panel?: MapPanelId;
  /** The day the replay opens on. */
  day?: string;
}) {
  useMapSync();
  useGhostExpiryRefetch();
  useShakeToBump();
  const [view] = useState(loadSavedView);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  /** What the address is about is still looked for: the map goes there once it is found. */
  const [seeking, setSeeking] = useState(subject !== null);
  const [named, setNamed] = useState(false);

  return (
    <div ref={setFrame} data-map-frame className="absolute inset-0 overflow-hidden">
      <MapFrame value={frame}>
        <MapView initialCenter={view.center} initialZoom={view.zoom} finding={!named}>
          <Camera centerOnFirstFix={!view.remembered} />
          <RememberView />
          <ModesEnd asked={subject !== null} />
          <CreateHere />
          <Turf />
          <LivePins />
          <LinkedPointMarker />
          <PressedPoint />
          <Suspense>
            <PlacesLayer />
          </Suspense>
          <Suspense>
            <HappeningsLayer />
          </Suspense>
          <TopChrome
            seeking={seeking}
            centerOnFirstFix={!view.remembered}
            onNamed={() => setNamed(true)}
          />
          <MapButtons />
          <BottomChrome />
          <Meeting />
          {/* What was open when the map was left waits for what the address asks for, which takes its
              place: a sheet over the address before it is taken would stay in the history. */}
          {!subject && !panel && <PanelHost />}
          <EffectsLayer />
          <OpenSubject
            subject={subject}
            onTaken={onSubjectTaken}
            onFound={() => setSeeking(false)}
          />
          {panel && <OpenPanel panel={panel} day={day} />}
        </MapView>
      </MapFrame>
    </div>
  );
}

/**
 * Keeps the camera honest about what is visible: the parts of the map under
 * floating chrome become padding, so "centre on me" lands in the middle of
 * what can be seen. On a first visit it also brings the map to the person as
 * soon as their position is known, until they move the map themselves.
 */
function Camera({ centerOnFirstFix }: { centerOnFirstFix: boolean }) {
  const map = useMap();
  const insets = useMapUi((state) => state.insets);
  const wide = useIsWide();
  const hasOwn = useLocations((state) => state.own !== null);
  const steering = useRef(centerOnFirstFix);
  const busy = useMapUi((state) => state.stack.length > 0);
  const first = useRef(true);
  const coveredBefore = useRef(0);

  const max = (side: "top" | "bottom" | "left") =>
    Math.max(
      0,
      ...Object.values(insets)
        .filter((inset) => inset.side === side)
        .map((inset) => inset.size),
    );
  const top = max("top");
  const bottom = Math.max(wide ? 0 : TAB_BAR, max("bottom"));
  const left = max("left");

  useEffect(() => {
    const stop = (event: { originalEvent?: unknown }) => {
      onMoveStart(event);
      if (event.originalEvent) steering.current = false;
    };
    map.on("movestart", stop);
    return () => {
      map.off("movestart", stop);
    };
  }, [map]);

  // Someone who has opened something is looking at where it is: the map stays there.
  useEffect(() => {
    if (busy) steering.current = false;
  }, [busy]);

  useEffect(() => {
    // Never squeeze the visible part to nothing on a short screen.
    const room = Math.max(0, map.getContainer().clientHeight - 180);
    // A sheet hides what is under it; what floats along the top is seen through, and gives way.
    const under = Math.min(bottom, room);
    const padding = { top: Math.min(top, room - under), bottom: under, left, right: 0 };
    const own = useLocations.getState().own;
    const covered = padding.top + padding.bottom + padding.left;
    const target = takeAim(covered > coveredBefore.current);
    coveredBefore.current = covered;
    if (target && "points" in target) {
      steering.current = false;
      map.jumpTo({ padding }, AIMED);
      fitMapToPoints(map, target.points, target, AIMED);
    } else if (target) {
      // A sheet opened because of a tap that also flew somewhere: land there, in what is still visible.
      steering.current = false;
      map.easeTo(
        {
          padding,
          center: [target.lng, target.lat],
          zoom: target.zoom,
          duration: 600,
          essential: true,
        },
        AIMED,
      );
    } else if (steering.current && hasOwn && own) {
      map.easeTo({
        padding,
        center: [own.lng, own.lat],
        zoom: 15,
        duration: first.current ? 0 : 600,
        essential: true,
      });
    } else {
      const box = map.getContainer();
      const center = map.unproject([
        (padding.left + box.clientWidth) / 2,
        (padding.top + box.clientHeight - padding.bottom) / 2,
      ]);
      map.jumpTo({ padding, center }, ONLY_COVERED);
    }
    first.current = false;
  }, [map, top, bottom, left, hasOwn]);

  // Once the first fix has had time to settle, the map is the person's to move.
  useEffect(() => {
    if (!hasOwn) return;
    const timer = setTimeout(() => {
      steering.current = false;
    }, 4000);
    return () => clearTimeout(timer);
  }, [hasOwn]);

  return null;
}

/** Reopens the map where the user left it. */
function RememberView() {
  const map = useMap();
  useEffect(() => {
    const save = () => {
      const box = map.getContainer();
      const center = map.unproject([box.clientWidth / 2, box.clientHeight / 2]);
      window.localStorage.setItem(
        LAST_VIEW_KEY,
        JSON.stringify({ center: [center.lng, center.lat], zoom: map.getZoom() }),
      );
    };
    map.on("moveend", save);
    return () => {
      map.off("moveend", save);
    };
  }, [map]);
  return null;
}

/**
 * What is made from the map is for what it is about right now: the friend whose sheet is open, the
 * place or the point whose sheet is open, else the spot in the middle of what can be seen.
 */
function CreateHere() {
  const map = useMap();
  const friends = useFriendsById();
  const myId = useMe()?.user?.id;
  useCreateSubject(() => {
    const { stack } = useMapUi.getState();
    const top = stack.at(-1);
    if (top?.kind === "friend" || top?.kind === "story")
      return { friend: friends[top.userId]?.user };
    if (top?.kind === "place") {
      const { id, name, center } = top.place;
      // A place whose name is not for others (one's home) is not written into anything.
      return center && mayNamePlace(top.place, myId)
        ? { here: { lat: center.lat, lng: center.lng, name, placeId: id } }
        : {};
    }
    if (top?.kind === "point") return { here: { ...top.point, name: top.name } };
    if (top) return {};
    return { here: hereOnMap(map.getCenter(), map.getZoom()) };
  });
  return null;
}

/** Who is where now; a day's replay has its own pins, and nothing of now moves under them. */
function LivePins() {
  if (useReplaying()) return null;
  return (
    <>
      <FriendLayer />
      <TripLayer />
      <OwnMarker />
    </>
  );
}

/** The ground everyone uncovered, while the viewer has it on. */
function Turf() {
  return useTurfShown() ? (
    <Suspense>
      <TurfLayer />
    </Suspense>
  ) : null;
}

/** The bar that picks who meets halfway, while somebody is picking. */
function Meeting() {
  return useMeeting() ? <MeetBar /> : null;
}

/**
 * A replay ends with whatever is about now: an SOS, a panel about it, what an address leads to,
 * friends being picked to meet halfway. Picking them ends with an SOS alone: it is about now
 * itself, and what else opens lies over its bar. The map stays where that wants it.
 */
function ModesEnd({ asked }: { asked: boolean }) {
  const { t } = useTranslation("map");
  const replaying = useReplaying();
  const meeting = useMeeting();
  const { data: sos } = useActiveSos();
  const alarm = Boolean(sos?.mine) || sosUserIds(sos).size > 0;
  const live = useMapUi(({ stack }) => stack.some(isLivePanel));
  useEffect(() => {
    if (!replaying || !(alarm || live || asked || meeting)) return;
    endReplay();
    if (alarm) toast(t("replay.sos"));
  }, [replaying, alarm, live, asked, meeting]);
  useEffect(() => {
    if (!meeting || !alarm) return;
    endMeet();
    toast(t("meet.sos"));
  }, [meeting, alarm]);
  return null;
}

/** Every friend's pin: alone, stacked with others that overlap, or as part of a gathering. */
function FriendLayer() {
  const friendName = useFriendName();
  const map = useMap();
  const friends = useFriendsById();
  const locations = useLocations((state) => state.friends);
  const { data: gatherings } = useGatherings();
  const { data: sos } = useActiveSos();
  const focusedId = useFocusedUserId();
  const flyTo = useFlyTo();
  const flyToUser = useFlyToUser();
  const showNames = useMapValue((instance) => instance.getZoom() >= NAME_ZOOM, "zoom");
  const [layout, setLayout] = useState<{ clusters: Stack[]; onScreen: string[] }>({
    clusters: [],
    onScreen: [],
  });
  const [expanded, setExpanded] = useState<string | null>(null);
  const { open } = useMapUi();
  const picked = useMeet((state) => state.picked);
  const allPicked = (userIds: string[]) =>
    picked !== null && userIds.length > 0 && userIds.every((id) => picked.includes(id));

  const gathered = new Set(
    (gatherings ?? []).flatMap((gathering) =>
      gathering.members.map((member) => member.user?.id ?? ""),
    ),
  );
  const inSos = sosUserIds(sos);
  const visible = Object.values(locations).filter(
    (location) =>
      location.position &&
      friends[location.userId]?.user &&
      (!gathered.has(location.userId) || inSos.has(location.userId)),
  );
  const signature = visible
    .map(
      (location) =>
        `${location.userId}:${location.position?.lat.toFixed(5)},${location.position?.lng.toFixed(5)}`,
    )
    .join("|");

  // Which pins are on screen and which of them overlap depends on the camera: look again
  // when a pin moves and while the map does — a few times a second, not on every frame.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const compute = () => {
      timer = undefined;
      const box = map.getContainer();
      const pins: { id: string; lng: number; lat: number }[] = [];
      const drawn: { id: string; x: number; y: number }[] = [];
      const onScreen: string[] = [];
      for (const location of visible) {
        const point = map.project([location.position?.lng ?? 0, location.position?.lat ?? 0]);
        const near =
          point.x > -OFFSCREEN_MARGIN &&
          point.y > -OFFSCREEN_MARGIN &&
          point.x < box.clientWidth + OFFSCREEN_MARGIN &&
          point.y < box.clientHeight + OFFSCREEN_MARGIN;
        // The friend whose sheet is open always keeps a pin of their own, and so does an SOS.
        if (location.userId === focusedId || inSos.has(location.userId))
          onScreen.push(location.userId);
        else if (near) {
          onScreen.push(location.userId);
          pins.push({
            id: location.userId,
            lng: location.position?.lng ?? 0,
            lat: location.position?.lat ?? 0,
          });
          drawn.push({ id: location.userId, x: point.x, y: point.y });
        }
      }
      const clusters = stacksOf(pins, drawn, map.getZoom(), map.getPitch());
      const next = { clusters, onScreen: onScreen.sort() };
      setLayout((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    };
    const schedule = () => {
      timer ??= setTimeout(compute, LAYOUT_EVERY_MS);
    };
    compute();
    map.on("move", schedule);
    map.on("moveend", schedule);
    return () => {
      clearTimeout(timer);
      map.off("move", schedule);
      map.off("moveend", schedule);
    };
  }, [map, signature, focusedId, sos]);
  const { clusters } = layout;
  const onScreen = new Set(layout.onScreen);

  // A fanned-out crowd folds back when the map itself is tapped.
  useEffect(() => {
    const collapse = (event: { originalEvent: MouseEvent }) => {
      if (event.originalEvent.target === map.getCanvas()) setExpanded(null);
    };
    map.on("click", collapse);
    return () => {
      map.off("click", collapse);
    };
  }, [map]);

  const select = (userId: string) => {
    if (isMeeting()) return pickToMeet([userId]);
    open({ kind: "friend", userId });
    flyToUser(userId);
  };

  const clusterOf = new Map<string, string>();
  for (const { ids } of clusters) for (const id of ids) clusterOf.set(id, ids.join("+"));
  const marker = (location: geo.FriendLocation, offset?: [number, number]) => {
    const friend = friends[location.userId];
    const user = friend?.user;
    if (!user) return null;
    return (
      <FriendMarker
        key={location.userId}
        user={user}
        name={friendName(friend, user)}
        location={location}
        focused={focusedId === location.userId}
        picked={allPicked([location.userId])}
        sos={inSos.has(location.userId)}
        showName={showNames || offset !== undefined}
        offset={offset}
        onSelect={() => select(location.userId)}
      />
    );
  };

  const areas = Object.values(locations)
    .filter(
      (location) =>
        location.position &&
        friends[location.userId]?.user &&
        // Whatever its age: a stand-in point must never be read as a position.
        isBlurred(location),
    )
    .map((location) => ({
      id: location.userId,
      lat: location.position?.lat ?? 0,
      lng: location.position?.lng ?? 0,
      radiusMeters: Math.max(500, location.accuracyMeters),
    }));

  return (
    <>
      <ApproximateAreas areas={areas} />
      {/* Only pins on (or just off) the screen exist as elements: hundreds of friends stay cheap. */}
      {visible
        .filter((location) => onScreen.has(location.userId) && !clusterOf.has(location.userId))
        .map((location) => marker(location))}
      {clusters.map((stack) => {
        const key = stack.ids.join("+");
        const members = stack.ids
          .map((id) => locations[id])
          .filter((location): location is geo.FriendLocation =>
            Boolean(location?.position && friends[location.userId]?.user),
          );
        if (members.length < 2) return members.map((location) => marker(location));
        const lat =
          members.reduce((sum, location) => sum + (location.position?.lat ?? 0), 0) /
          members.length;
        const lng =
          members.reduce((sum, location) => sum + (location.position?.lng ?? 0), 0) /
          members.length;
        const isOpen = expanded === key;
        return (
          <ClusterGroup key={key}>
            <ClusterMarker
              lat={lat}
              lng={lng}
              members={members.map(
                (location) => friends[location.userId]?.user as common.UserSummary,
              )}
              expanded={isOpen}
              picked={allPicked(stack.ids)}
              onSelect={() => {
                if (isOpen) return setExpanded(null);
                const open = openStack(
                  { count: members.length, partsAt: stack.partsAt },
                  map.getMaxZoom(),
                  FAN_LIMIT,
                );
                if (open.kind === "fan") setExpanded(key);
                else map.easeTo({ center: [lng, lat], zoom: open.zoom, duration: 700 });
              }}
            />
            {isOpen &&
              members.map((location, index) =>
                marker(
                  {
                    ...location,
                    position: { ...location.position, lat, lng },
                  } as geo.FriendLocation,
                  fanOffset(index, members.length),
                ),
              )}
          </ClusterGroup>
        );
      })}
      {(gatherings ?? []).map((gathering) => {
        const placed = gathering.members.flatMap(({ user }) =>
          user && locations[user.id]?.position ? [user.id] : [],
        );
        return gathering.center ? (
          <GatheringMarker
            key={gathering.id}
            id={gathering.id}
            lat={gathering.center.lat}
            lng={gathering.center.lng}
            members={gathering.members
              .map((member) => member.user)
              .filter((user): user is common.UserSummary => Boolean(user))}
            party={!gathering.atPrivatePlace}
            picked={allPicked(placed)}
            onSelect={() => {
              if (isMeeting()) return pickToMeet(placed);
              open({ kind: "gathering", id: gathering.id });
              if (gathering.center) flyTo(gathering.center.lng, gathering.center.lat, 16);
            }}
          />
        ) : null;
      })}
    </>
  );
}

function ClusterGroup({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** My own pin. Tapping it opens my sheet (sharing, ghost mode, who looked). */
function OwnMarker() {
  const { t } = useTranslation("map");
  const me = useMe();
  const own = useLocations((state) => state.own);
  const { data: ghost } = useGhostSettings();
  const { data: sos } = useActiveSos();
  const now = useNow(60_000);
  const open = useMapUi((state) => state.open);
  if (!own || !me?.user) return null;
  const hidden = ghostSummary(ghost, now) !== null;
  return (
    <MapPin
      lng={own.lng}
      lat={own.lat}
      zIndex={8}
      people={{ id: me.user.id, memberIds: [me.user.id] }}
    >
      <button
        type="button"
        onClick={() => open({ kind: "me" })}
        data-testid="own-pin"
        aria-label={t("me.open")}
        className="group flex flex-col items-center outline-none"
      >
        <span className="relative block transition-transform duration-200 ease-bounce group-hover:scale-105">
          <span
            className={cn(
              "absolute inset-0 animate-pulse-ring rounded-[1.25rem]",
              sos?.mine ? "bg-danger" : "bg-brand",
            )}
            aria-hidden
          />
          <span
            data-pin-face
            className={cn(
              "sticker relative block rounded-[1.25rem] p-[3px] group-focus-visible:ring-4 group-focus-visible:ring-brand/50",
              sos?.mine ? "bg-danger" : "bg-brand",
            )}
          >
            <Avatar user={me.user} size="lg" className="block [&>span]:rounded-[1rem]" />
          </span>
          {hidden && (
            <span className="sticker-sm absolute -top-3 -left-3 grid size-7 place-items-center rounded-full bg-ink text-surface">
              <Ghost className="size-3.5" />
            </span>
          )}
        </span>
        <span className="h-2.5 w-[3px] bg-ink" aria-hidden />
        <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-black text-on-brand">
          {sos?.mine ? "SOS" : t("you")}
        </span>
      </button>
    </MapPin>
  );
}

/** Opens the panel the address names, once: closed again, a reload does not bring it back. */
function OpenPanel({ panel, day }: { panel: MapPanelId; day?: string }) {
  const navigate = useNavigate({ from: "/map" });
  const map = useMap();
  useEffect(() => {
    // The address first, as `OpenSubject` does: the panel's history entry goes above the plain map's.
    useMapUi.getState().close();
    void navigate({
      to: "/map",
      search: ({ panel: _opened, day: _played, ...rest }) => rest,
      replace: true,
    }).then(() => {
      if (panel === "replay") startReplay(map, day);
      else if (panel === "meet") startMeet();
      else useMapUi.getState().open({ kind: panel });
    });
  }, [navigate, panel, day]);
  return null;
}

/** The search on the map: the app's one search field, which also finds the places around here. */
function MapSearch() {
  const { t } = useTranslation("common");
  const map = useMap();
  return (
    <button
      type="button"
      data-testid="map-search"
      onClick={() => {
        const { lat, lng } = map.getCenter();
        openQuickSearch({ near: { lat, lng } });
      }}
      className="pressable sticker-sm glass pointer-events-auto flex h-12 w-full max-w-md items-center gap-3 rounded-full px-4 text-left font-bold text-ink-soft"
    >
      <Search className="size-5 shrink-0" aria-hidden />
      <span className="truncate">{t("hub.search")}</span>
    </button>
  );
}

interface Opening {
  /** What the address is about is still looked for. */
  seeking: boolean;
  /** The map goes to the person as soon as their position is known (a first visit). */
  centerOnFirstFix: boolean;
  /** The first name is there, or it is known that there is none. */
  onNamed(): void;
}

/**
 * The view the title names; `null` until the map is where it opens, so that nobody reads the name of
 * a place it is about to leave: what covers it has its size (its middle is the middle of the rest),
 * and the person's first position or what the address is about is found, or will not be. From then on
 * it changes when the map moves, and not when a sheet or a notice covers more or less of it.
 */
function useNamedView({ seeking, centerOnFirstFix }: Opening) {
  const map = useMap();
  const wide = useIsWide();
  const covered = useMapUi(({ insets }) => {
    const sides = Object.values(insets).map(({ side }) => side);
    return sides.includes("top") && (!wide || sides.includes("left"));
  });
  const awaitsOwn = useAwaitsOwn();
  const ready = covered && !seeking && !(centerOnFirstFix && awaitsOwn);
  const [view, setView] = useState<{ lat: number; lng: number; zoom: number } | null>(null);
  const known = view !== null;
  useEffect(() => {
    const look = () => {
      const { lat, lng } = map.getCenter();
      setView({ lat, lng, zoom: map.getZoom() });
    };
    const onMoveEnd = (event: { originalEvent?: unknown; onlyCovered?: boolean }) => {
      if (event.onlyCovered) return;
      // Someone who moves the map before it has found its place is where they want to be.
      if (known || ready || event.originalEvent) look();
    };
    map.on("moveend", onMoveEnd);
    // A flight that what became known starts has begun by the next frame, and ends in a `moveend`.
    const frame =
      ready && !known ? requestAnimationFrame(() => map.isMoving() || look()) : undefined;
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      map.off("moveend", onMoveEnd);
    };
  }, [map, ready, known]);
  return view;
}

/** Everything along the top: where the map is looking, the story tray, and what is going on right now. */
function TopChrome(opening: Opening) {
  const ref = useCoveredInset<HTMLDivElement>("top");
  const tabs = useCoveredInset<HTMLDivElement>("tabs");
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 md:left-[25.5rem]">
      <div ref={ref} className="fills-down flex flex-col gap-2 p-4 pt-safe pr-20 md:p-6 md:pr-24">
        <div ref={tabs} className="flex flex-col gap-2">
          <MapSearch />
          <SectionSwitcher parent="map" onMap />
        </div>
        <MapTitle {...opening} />
        <Suspense fallback={<Held />}>
          <DayRow />
        </Suspense>
        <div className="flex flex-wrap items-start gap-2">
          <GhostIndicator />
          <TripChips />
        </div>
        <SharingNotice />
        <LocationAppCard />
        <SosBanners />
        <SharingNotice undelivered />
      </div>
    </div>
  );
}

/** Big place name of whatever the map is centred on; "World" when zoomed out. */
function MapTitle(opening: Opening) {
  const { t, i18n } = useTranslation("map");
  const view = useNamedView(opening);
  const { lat: centerLat, lng: centerLng, zoom } = view ?? { lat: 0, lng: 0, zoom: 11 };
  const zoomedOut = zoom < 4.5;
  // Round so that small pans reuse the cached name.
  const precision = zoom >= 12 ? 3 : zoom >= 8 ? 2 : 1;
  const lat = Number(centerLat.toFixed(precision));
  const lng = Number(centerLng.toFixed(precision));
  const { data, isFetching } = useQuery({
    queryKey: ["geo", "reverse", lat, lng, i18n.language],
    queryFn: () =>
      placeClient().reverseGeocode({ position: { lat, lng }, language: i18n.language }),
    enabled: Boolean(view) && !zoomedOut,
    staleTime: 10 * 60_000,
    retry: false,
    placeholderData: (previous) => previous,
  });
  // Also when there is no name, or no way to ask for it.
  const answered = view !== null && (zoomedOut || !isFetching);
  const { onNamed } = opening;
  useEffect(() => {
    if (answered) onNamed();
  }, [answered]);
  const name = zoomedOut ? t("world") : (data?.result?.name ?? "");
  const region = zoomedOut || data?.result?.region === name ? undefined : data?.result?.region;
  // Both lines have their room before the answer, and for a place without a region: what is below
  // stays where it is while the map is moved about.
  return (
    <div>
      <div className="h-7.5 text-2xl leading-tight md:h-15 md:text-5xl">
        {name && (
          <h1
            key={name}
            className="animate-slide-up truncate font-black tracking-tight text-ink drop-shadow-[0_2px_0_var(--surface)]"
          >
            {name}
          </h1>
        )}
      </div>
      <OfflineInstead className="text-sm text-ink drop-shadow-[0_1px_0_var(--surface)]">
        <p className="h-5 truncate text-sm font-bold text-ink-soft drop-shadow-[0_1px_0_var(--surface)]">
          {region}
        </p>
      </OfflineInstead>
    </div>
  );
}

/**
 * Says why my own pin is missing, at the moment it matters, with the one thing to do about it.
 * That positions do not get through (`undelivered`) comes and goes with the connection: it has its
 * own place below everything else, so that nothing on the map's top moves for it.
 */
function SharingNotice({ undelivered: below = false }: { undelivered?: boolean }) {
  const { t } = useTranslation(["map", "permissions"]);
  const state = useSharingState();
  const { start, confirmStop, stopFailed } = useSharing();
  const queryClient = useQueryClient();
  const undelivered = useUndeliveredBody();
  const urgent = useUrgent<HTMLDivElement>();
  if (state === "sharing" || state === "starting") return null;
  // This device stopped sending (a stop, a revoked permission) but the server never heard:
  // that outranks everything else, and stays until the server has been told.
  const failed = stopFailed && state !== "sessionEnded";
  const copy = failed ? "stopFailed" : state;
  if ((copy === "undelivered") !== below) return null;
  const action = failed
    ? t("sharing.tellAgain")
    : state === "needsConsent" || state === "needsPermission"
      ? t("sharing.turnOn")
      : state === "stopped"
        ? t("sharing.resume")
        : state === "unavailable"
          ? t("sharing.retry")
          : state === "sessionEnded"
            ? t("sharing.reload")
            : null;
  const act = failed
    ? () => void confirmStop()
    : state === "sessionEnded"
      ? () => window.location.reload()
      : () => start(queryClient);
  return (
    <div
      // Friends still see where this device was: the way to end that is not covered either.
      ref={failed ? urgent : undefined}
      className={cn(
        "sticker-sm pointer-events-auto flex w-full max-w-md flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-4 py-2.5",
        failed ? "bg-danger text-white" : "glass",
      )}
      role={failed ? "alert" : undefined}
      data-testid="sharing-notice"
      data-state={copy}
    >
      <span className="text-2xl" aria-hidden>
        {failed
          ? "⚠️"
          : state === "stopped"
            ? "⏸️"
            : state === "blocked"
              ? "🚫"
              : state === "undelivered"
                ? "📡"
                : "📍"}
      </span>
      <p
        className={cn(
          "min-w-[11rem] flex-1 text-xs leading-relaxed font-bold",
          failed ? "text-white" : "text-ink-soft",
        )}
      >
        <span className={cn("block text-sm font-black", !failed && "text-ink")}>
          {t(`sharing.${copy}.title`)}
        </span>
        {copy === "blocked"
          ? // The steps of this browser to allow it again.
            t(`permissions:browser.${browserFamily()}`, {
              name: t("permissions:kinds.location.name"),
            })
          : copy === "undelivered"
            ? undelivered
            : t(`sharing.${copy}.body`)}
      </p>
      {action && (
        <button
          type="button"
          onClick={act}
          className="pressable sticker-sm ml-auto h-9 shrink-0 rounded-full bg-lime px-3.5 text-xs font-black text-[#17122b]"
        >
          {action}
        </button>
      )}
    </div>
  );
}

function RoundButton({
  label,
  active,
  className,
  children,
  ...props
}: {
  label: string;
  active?: boolean;
  className?: string;
  children: ReactNode;
  disabled?: boolean;
  onClick?(): void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "sticker-sm pressable grid size-12 place-items-center rounded-full disabled:opacity-50",
        active ? "bg-ink text-surface" : "glass",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** The column of round buttons: friends, locate me, everyone, ghost mode, more, calm; compass and zoom where they help. */
function MapButtons() {
  const { t } = useTranslation("map");
  const map = useMap();
  const own = useLocations((state) => state.own);
  const flyTo = useFlyTo();
  const { open } = useMapUi();
  const { data: ghost } = useGhostSettings();
  const { calm, setCalm } = useHappenings();
  const turf = useTurf((state) => state.on);
  const now = useNow(60_000);
  const rotated = useMapValue(
    (instance) => Math.abs(instance.getBearing()) > 1 || instance.getPitch() > 1,
    "rotate pitch",
  );
  const bearing = useMapValue((instance) => Math.round(instance.getBearing()), "rotate");

  const showEveryone = () => {
    const { replay } = useReplay.getState();
    if (replay) return fitMapToPoints(map, [...replay.points], { maxZoom: 15 });
    const points = Object.values(useLocations.getState().friends)
      .filter((location) => location.position)
      .map((location) => ({ lat: location.position?.lat ?? 0, lng: location.position?.lng ?? 0 }));
    if (own) points.push({ lat: own.lat, lng: own.lng });
    fitMapToPoints(map, points, { maxZoom: 15 });
  };

  return (
    <div
      className="absolute top-0 right-0 z-20 flex flex-col gap-2 p-4 pt-safe md:p-6"
      role="toolbar"
      aria-orientation="vertical"
      aria-label={t("controls.label")}
    >
      {/* Wide screens have the notifications in the rail. */}
      <NotificationsBell className="glass sticker-sm pressable size-12 md:hidden" />
      <RoundButton label={t("list.title")} onClick={() => open({ kind: "friends" })}>
        <Users className="size-5" />
      </RoundButton>
      <RoundButton
        label={t("recenter")}
        disabled={!own}
        onClick={() => own && flyTo(own.lng, own.lat, 16)}
      >
        <LocateFixed className="size-5" />
      </RoundButton>
      <RoundButton label={t("showEveryone")} onClick={showEveryone}>
        <span className="text-lg leading-none" aria-hidden>
          🌏
        </span>
      </RoundButton>
      <RoundButton
        label={t("ghost.title")}
        active={ghostSummary(ghost, now) !== null}
        onClick={() => open({ kind: "ghost" })}
      >
        <Ghost className="size-5" />
      </RoundButton>
      <Menu
        title={t("controls.more")}
        trigger={
          <button
            type="button"
            aria-label={t("controls.more")}
            title={t("controls.more")}
            className="glass sticker-sm pressable grid size-12 place-items-center rounded-full"
          >
            <MoreHorizontal className="size-5" />
          </button>
        }
        actions={[
          { label: t("me.menu"), icon: <UserRound />, onSelect: () => open({ kind: "me" }) },
          {
            label: t("replay.open"),
            icon: <History />,
            onSelect: () => startReplay(map),
          },
          { label: t("meet.open"), icon: <Target />, onSelect: () => startMeet() },
          {
            id: "turf",
            label: t(turf && !calm ? "turf.hide" : "turf.show"),
            icon: <Hexagon />,
            refused: calm ? t("turf.calm") : undefined,
            onSelect: () => (calm ? toast(t("turf.calm")) : setTurf(!turf)),
          },
          {
            label: t("trips.title"),
            icon: <Navigation />,
            onSelect: () => open({ kind: "trips" }),
          },
          {
            label: t("safety.title"),
            icon: <BellRing />,
            onSelect: () => open({ kind: "safety" }),
          },
          { label: t("shares.title"), icon: <Link2 />, onSelect: () => open({ kind: "shares" }) },
        ]}
      />
      <RoundButton label={t("happenings.calm")} active={calm} onClick={() => setCalm(!calm)}>
        <Sparkles className="size-5" />
      </RoundButton>
      {rotated && (
        <RoundButton
          label={t("controls.north")}
          onClick={() => map.easeTo({ bearing: 0, pitch: 0, duration: 400 })}
        >
          <Compass
            className="size-5 transition-transform"
            style={{ transform: `rotate(${-bearing - 45}deg)` }}
          />
        </RoundButton>
      )}
      <div className="hidden flex-col gap-2 md:flex">
        <RoundButton label={t("controls.zoomIn")} onClick={() => map.zoomIn()}>
          <Plus className="size-5" />
        </RoundButton>
        <RoundButton label={t("controls.zoomOut")} onClick={() => map.zoomOut()}>
          <Minus className="size-5" />
        </RoundButton>
      </div>
    </div>
  );
}

/** On phones, with no sheet open: the row of friends to fly to — or the invitation to add some. */
function BottomChrome() {
  const friendName = useFriendName();
  const formatDistance = useFormatDistance();
  const wide = useIsWide();
  const sheetOpen = useMapUi((state) => state.stack.length > 0);
  const friends = useFriendsById();
  const friendsKnown = useFriendsKnown();
  const locations = useLocations((state) => state.friends);
  const online = useLocations((state) => state.online);
  const own = useLocations((state) => state.own);
  const { data: ghost } = useGhostSettings();
  const flyToUser = useFlyToUser();
  const { open } = useMapUi();
  const now = useNow(30_000);
  const replaying = useReplaying();
  const meeting = useMeeting();
  const shown = !replaying && !meeting && !wide && !sheetOpen;
  const ref = useCoveredInset<HTMLDivElement>("bottom", shown);
  // The next thing to do on a map without friends: toasts stop above it.
  const invitation = useStandsOnBottom(ref);
  if (!shown) return null;

  const entries = Object.values(locations)
    .filter((location) => location.position && friends[location.userId]?.user)
    .map((location) => {
      const friend = friends[location.userId];
      const mutual = seeEachOther(location, ghostRuleFor(ghost, location.userId, now), now);
      return {
        location,
        friend,
        user: friend?.user as common.UserSummary,
        distance: mutual ? distanceTo(own, location) : null,
      };
    })
    .sort(
      (a, b) => (a.distance ?? Number.POSITIVE_INFINITY) - (b.distance ?? Number.POSITIVE_INFINITY),
    );

  if (Object.keys(friends).length === 0) {
    // Friends that are still being read are not "no friends": the invitation waits for the answer.
    if (!friendsKnown) return null;
    return (
      <div className="absolute inset-x-0 bottom-[5.5rem] z-20 flex justify-center px-4">
        <div
          ref={invitation}
          className="glass sticker flex w-full max-w-sm items-center gap-3 rounded-3xl p-3"
          data-testid="map-empty"
        >
          <NothingStrip of="mapFriends" />
        </div>
      </div>
    );
  }
  if (entries.length === 0) return null;
  return (
    <div className="absolute inset-x-0 bottom-[5.5rem] z-20 flex justify-center">
      <div
        ref={ref}
        className="scrollbar-none flex max-w-full gap-3 overflow-x-auto px-4 py-2"
        data-testid="friend-carousel"
      >
        {entries.map(({ location, friend, user, distance }) => (
          <button
            key={user.id}
            type="button"
            aria-label={friendName(friend, user)}
            onClick={() => {
              open({ kind: "friend", userId: user.id });
              flyToUser(user.id);
            }}
            className={cn(
              "pressable flex w-16 shrink-0 flex-col items-center gap-1",
              pinState(location, now) !== "live" && "opacity-70",
            )}
          >
            <Avatar user={user} size="lg" outlined online={online[user.id]} />
            <span className="glass w-full truncate rounded-full px-1.5 text-center text-[10px] font-black">
              {distance !== null ? formatDistance(distance) : friendName(friend, user)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Shows the open panel: a sheet on phones, the side panel on wide screens (where the friend list is always there). */
function PanelHost() {
  const wide = useIsWide();
  const top = useMapUi((state) => state.stack.at(-1));
  const panel: Panel | null = top ?? (wide ? { kind: "friends" } : null);
  if (!panel) return null;
  switch (panel.kind) {
    case "friends":
      return <FriendListPanel key={panel.memberIds?.join()} memberIds={panel.memberIds} />;
    case "friend":
      return <FriendSheet key={panel.userId} userId={panel.userId} />;
    case "gathering":
      return <GatheringSheet key={panel.id} id={panel.id} />;
    case "me":
      return <MeSheet />;
    case "ghost":
      return <GhostPanel />;
    case "trips":
      return <TripsPanel />;
    case "safety":
      return <SafetyPanel />;
    case "shares":
      return <SharesPanel />;
    case "story":
      return <StoryPanel key={panel.userId} userId={panel.userId} />;
    case "place":
      return <PlaceSheet key={panel.place.id} place={panel.place} />;
    case "point":
      return (
        <PointSheet
          key={`${panel.point.lat},${panel.point.lng}`}
          point={panel.point}
          called={panel.name}
        />
      );
    case "post":
      return <PostCard key={panel.post.id} thing={panel.thing} post={panel.post} />;
    case "drop":
      return <DropSheet key={panel.id} id={panel.id} />;
    case "flag":
      return <FlagSheet key={panel.flag.id} flag={panel.flag} />;
    case "meet":
      return <MeetSheet middle={panel.middle} />;
    case "happenings":
      return <HappeningsPanel key={panel.ids.join()} ids={panel.ids} />;
    case "turf":
      return <TurfSheet spot={panel.spot} />;
    case "recap":
      return <RecapSheet key={panel.thing.id} thing={panel.thing} />;
  }
}
