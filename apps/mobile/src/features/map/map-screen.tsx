import { Camera, type CameraRef, Map as MapLibre, Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import { create, type geo, social, toMillis } from "@tokuly/api";
import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { compactDuration } from "@tokuly/core/format";
import {
  type Area,
  areaOf,
  type Cover,
  type FlagSubject,
  type Happening,
  planMark,
  type Replay,
  showsDay,
} from "@tokuly/core/happenings";
import {
  CLOSEST_ZOOM,
  type FootprintsOf,
  type FoundSubject,
  flightMs,
  footprintsOf,
  hereOnMap,
  isTurned,
  type Look,
  type MapPoint,
  ME_SUBTITLES,
  type MePart,
  mapState,
  openingView,
  openStack,
  PIN,
  type PostRef,
  pinsNamed,
  pressedPoint,
  replayDayOf,
  STREETS_ZOOM,
  sosUserIds,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import type { Middle } from "@tokuly/core/meet";
import { mapPanel } from "@tokuly/core/navigation";
import { mayNamePlace } from "@tokuly/core/places";
import { personQuery } from "@tokuly/core/profile";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  ChevronRight,
  Compass,
  Ellipsis,
  Ghost,
  LocateFixed,
  Search,
  Sparkles,
  Users,
} from "lucide-react-native";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AccessibilityInfo, BackHandler, Keyboard, Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UserFace, useHandleOf, useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { NotRead, notRead } from "#/components/page";
import { StandsOnTop } from "#/components/stands-on-top";
import { useCreateSubject } from "#/features/create/store";
import { MyNumbers, type NumbersPart, PersonNumbers } from "#/features/footprints/numbers";
import { useAccountTimeZone } from "#/features/history/data";
import { NotificationsBell } from "#/features/navigation/notifications-bell";
import { SectionSwitcher } from "#/features/navigation/section-switcher";
import { PlaceBubble } from "#/features/places/parts";
import { nearParam } from "#/features/search/data";
import { useMe } from "#/features/session/store";
import { useLiveliness } from "#/features/settings/preferences";
import { profileClient } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { sideOf, useLayout } from "#/lib/layout";
import { useMapStyle } from "#/lib/map-style";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import {
  boundsOf,
  boundsOfPoints,
  type Crowd,
  crowdsAt,
  fannedPins,
  gatheringCrowds,
} from "./crowds";
import {
  useActiveSos,
  useAllFriends,
  useFriendName,
  useFriendsById,
  useGatherings,
  useGhostSettings,
} from "./data";
import { useDayRowOver } from "./day-row";
import { DropPanel, useDropHead } from "./drops/panel";
import { EffectsLayer } from "./effects-layer";
import { FlagCard, FlagFace } from "./flag-card";
import type { ViewAtRest } from "./footprints/layer";
import { FootprintsBar, NumbersTabs, TurfPanel } from "./footprints/panel";
import { useLayerSays } from "./footprints/store";
import { FriendCard } from "./friend-card";
import { FriendList } from "./friend-list";
import { CrowdPin, FriendPin, GatheringPin, OwnPin } from "./friend-pin";
import { ghostChipText } from "./ghost";
import {
  Echoes,
  HappeningEcho,
  HappeningPops,
  HappeningsLayer,
  HappeningsPanel,
  HappeningsSync,
  LAYERS,
  middleOf,
  type OpensOnMap,
  PlayingPin,
  PostCard,
  projector,
  RecapFigures,
  RecapLayer,
  RecapPanel,
  ReelPanel,
  ReplayDay,
  Travellers,
  useHappenings,
  useOpenDrawn,
  useReelHead,
} from "./happenings";
import { keepWhereItIs, whereItWasLeft } from "./last-view";
import { GatheringPanel, LinkedPoint, ThingPoint, type ThingSpot } from "./linked";
import { useLocations } from "./locations-store";
import { FriendCarousel, MapTitle } from "./map-hud";
import { MapSheet } from "./map-sheet";
import { useFriendMarks } from "./marks";
import { MePanel, MeTabs } from "./me-panel";
import { MeetBar, MeetLayer, MeetPanel } from "./meet";
import { endMeet, pickToMeet, startMeet, useMeet } from "./meet-store";
import { endReplay, isReplaying, openReplay, useReplay, useReplaying } from "./replay-store";
import { useShake } from "./shake";
import { useShakeToBump } from "./shake-to-bump";
import { useAwaitsOwn } from "./sharing";
import { SosAnswer, SosPanel } from "./sos";
import { PLACES_ZOOM, PlacesLayer } from "./spot/places-layer";
import { PlaceSpot, PointBubble, PointSpot } from "./spot/sheets";
import { CalmBar } from "./state-bar";
import { StatusLine, useStatusRoom } from "./status-line";
import { StatusPill } from "./status-pill";
import { useMapSubject } from "./subject";
import { TripLayer } from "./trips";

/** Once it is on: h3-js, which comes with it, sets aside 32 MB. */
const FootprintsLayer = lazy(() =>
  import("./footprints/layer").then((module) => ({ default: module.FootprintsLayer })),
);

/** A pin at the usual text size, until one is measured. */
const PIN_HEIGHT = PIN.points + 27;
/** From the top edge to what floats over the map, and from the toolbar to a sheet. */
const HUD_TOP = 12;
/** How far in from the left the title and what is under it stand. */
const TITLE_LEFT = 16;
const SHEET_GAP = 8;
/** Around a pin beside a sheet: the red of an SOS reaches out over the face. */
const PIN_GAP = 8;
/** The name that hangs below an open pin's spot, over its card. */
const PIN_NAME = 24;
/** The card on a window wider than a phone: beside the map's middle, not over it, as on the web. */
const SIDE_SHEET = 400;
/** A sheet keeps this much where a small screen has no room for both it and the pin. */
const MIN_SHEET = 240;
/** The least of a lowered card that stays in sight: its top and a line of what is in it. */
const MIN_PEEK = 132;
/** What a sheet about several places leaves of the map: all of them are in view there. */
const SEVERAL_ROOM = 140;

type Panel =
  /** `sos`: the one that was running when the card was opened. */
  | { kind: "friend"; userId: string; sos?: geo.Sos }
  /** What happens at one pin or place, or on the whole map. */
  | { kind: "happenings"; ids?: string[] }
  /** The plan or event a flag stands for, under the words the flag had. */
  | { kind: "flag"; flag: FlagSubject; title: string; spot?: ThingSpot }
  /** A trip that is over: the map draws its way while this is open, or something opened from it. */
  | { kind: "recap"; thing: Happening }
  /** What one friend did today, played along the map. */
  | { kind: "reel"; userId: string }
  /** `group`: the friends in a group chat; the ones without a pin are listed too. */
  | { kind: "list"; memberIds?: string[]; group?: boolean }
  /** What a link to the map led to. */
  | { kind: "gathering"; id: string }
  /** A place that was tapped, a point that was pressed, or what a link led to. */
  | { kind: "place"; place: geo.Place }
  | { kind: "point"; point: MapPoint; name?: string }
  /** Something posted, where it happened. */
  | { kind: "post"; thing: Happening; post: PostRef; spot?: ThingSpot }
  /** Something left at a place for friends. */
  | { kind: "drop"; id: string }
  /** The places around the middle of the friends who were picked, as they stood then. */
  | { kind: "meet"; middle: Middle }
  /** The numbers of the あしあと the map shows: one's own at a tab, or the person's whose layer it is. */
  | { kind: "footprints"; part: NumbersPart }
  /** Who knows a cell of everyone's あしあと. */
  | { kind: "turf"; spot: TurfSpot }
  /** My own sheet, at the part of how I am seen that is asked for. */
  | { kind: "me"; part: MePart }
  | { kind: "sos" }
  | { kind: "more" };

/** The sheets about now: what they are opened from is the live map, so a replay ends with them. */
const ABOUT_NOW: ReadonlySet<Panel["kind"]> = new Set(["friend", "list", "gathering", "me", "sos"]);

const NO_PADDING = { top: 0, right: 0, bottom: 0, left: 0 };
/** What the bar of a state of the map needs beside a sheet to have a place of its own there, and its widest. */
const MIN_BAR = 340;
const MAX_BAR = 576;
/** Such a bar at the usual text size, until it is measured. */
const BAR_HEIGHT = 60;

const membersOf = (crowds: readonly Crowd[]) =>
  new Set(crowds.flatMap(({ members }) => members.map(({ userId }) => userId)));

/** The sheets about something on the map: its pin has room beside them. */
const WITH_PIN: ReadonlySet<Panel["kind"]> = new Set([
  "meet",
  "friend",
  "gathering",
  "place",
  "point",
  "post",
  "drop",
  "flag",
  "recap",
  "reel",
]);

/** Those whose content arrives late have their height from the start. */
const TALL: ReadonlySet<Panel["kind"]> = new Set([
  "meet",
  "place",
  "point",
  "drop",
  "me",
  "footprints",
]);

/** Those with a text field in them make room for the keyboard. */
const TYPED_IN: ReadonlySet<Panel["kind"]> = new Set(["list", "me"]);

/**
 * Pins are `Marker`s, real native views: Android draws a `ViewAnnotation`'s
 * children into a bitmap, which can neither be tapped nor read by a screen
 * reader (or a test).
 *
 * The live friend map: friends' faces where they are, a card for the one
 * tapped, my own pin with everything about my position behind it, ghost mode one tap away. Pins
 * move as the realtime connection reports them (`useMapSync`); those that
 * would cover each other at the current zoom are one stack (`crowdsAt`).
 */
export function MapScreen() {
  const handleOf = useHandleOf();
  const friendName = useFriendName();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const overlayBottom = insets.bottom + 76;
  const camera = useRef<CameraRef>(null);
  const mapLoaded = useRef(false);
  /** On its way somewhere: until then its middle is a place it is leaving. */
  const flying = useRef(false);
  /** The map is where it opens: at what a link is about, once that is found and the map got there. */
  const [opened, setOpened] = useState(false);
  const [start] = useState(() => openingView(whereItWasLeft));
  /** What it looks at now, on its way somewhere too: a flight takes as long as its way from here is. */
  const looksAt = useRef<Look>({ lng: start.center[0], lat: start.center[1], zoom: start.zoom });
  const still = useLiveliness() === 0;
  const own = useLocations((state) => state.own);
  const awaitsOwn = useAwaitsOwn();
  /** Not left anywhere: it goes to the person once, unless they moved it or it was sent somewhere before. */
  const seeksOwn = useRef(!start.remembered);
  const setOff = () => {
    flying.current = true;
    seeksOwn.current = false;
  };
  const arrived = () => {
    const awaited = seeksOwn.current && awaitsOwn;
    if (mapLoaded.current && !flying.current && !seeking.current && !awaited) setOpened(true);
  };
  /** Where the map was sent before it had loaded: it may not have heard, and is sent again then. */
  const sentTo = useRef<[lng: number, lat: number, withSheet: boolean] | null>(null);
  const now = useNow();
  const friendsRead = useAllFriends();
  const friends = useFriendsById();
  const locations = useLocations((state) => state.friends);
  const online = useLocations((state) => state.online);
  const marks = useFriendMarks(now);
  const { data: ghost } = useGhostSettings();
  // Unread is quiet: the status line says it (`UnreadStatus`).
  const { data: sos } = useActiveSos();
  // What is open, and under it what it was opened from: back leads there.
  const [stack, setStack] = useState<readonly Panel[]>([]);
  const panel = stack.at(-1) ?? null;
  const recap = stack.findLast((open) => open.kind === "recap")?.thing;
  const setPanel = (next: Panel) => setStack([next]);
  const openMe = (part: MePart) => setPanel({ kind: "me", part });
  const pushPanel = (next: Panel) => setStack((open) => [...open, next]);
  /** Another part of my own sheet, in the place of the one that is open. */
  const turnMe = (part: MePart) => turn({ kind: "me", part });
  const turnNumbers = (part: NumbersPart) => turn({ kind: "footprints", part });
  /** How far down each sheet of the stack was read: back leads to the same line of it. */
  const read = useRef(new WeakMap<Panel, number>()).current;
  /** Those left at their lower height: back leads to that too. */
  const low = useRef(new WeakSet<Panel>()).current;
  const turn = (next: Panel) => {
    if (panel && low.has(panel)) low.add(next);
    setStack((open) => [...open.slice(0, -1), next]);
  };
  const gatheringsRead = useGatherings();
  const { data: gatherings = [] } = gatheringsRead;
  const [friendSearch, setFriendSearch] = useState("");
  const { style: shaken, shake } = useShake();
  useShakeToBump();
  const [mapSize, setMapSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(start.zoom);
  const [mapView, setMapView] = useState({
    center: start.center,
    zoom: start.zoom,
    bearing: 0,
    /** What is in the middle of the screen: `center` is in the middle of what a sheet leaves free. */
    middle: start.center,
    pitch: 0,
    /** The ground on screen, for what is asked of it; none before the map says. */
    area: undefined as Area | undefined,
  });
  const [pinHeight, setPinHeight] = useState(PIN_HEIGHT);
  /** Where the title's part begins, and where in it the status line does. */
  const [titleTop, setTitleTop] = useState(0);
  const [lineTop, setLineTop] = useState(0);
  const lineRoom = useStatusRoom();
  /** The ground on screen as the map gave it, once it came to rest. */
  const [atRest, setAtRest] = useState<ViewAtRest | null>(null);
  /** Whose あしあと the map shows: its address says so, as on the web. */
  const address = useLocalSearchParams<Record<string, string>>();
  const steps = footprintsOf(address);
  const showSteps = (of: FootprintsOf | undefined) => {
    // `panel` too: everyone's was asked for with it before.
    router.setParams({ footprints: of, panel: undefined });
    setStack((open) => open.filter(({ kind }) => kind !== "turf" && (of || kind !== "footprints")));
  };
  const calm = useHappenings((state) => state.calm);
  const setCalm = useHappenings((state) => state.setCalm);

  const replaying = useReplaying();
  const zone = useAccountTimeZone();
  const [barHeight, setBarHeight] = useState(BAR_HEIGHT);
  /** The map as it was before the replay: where it looked, and what was open. */
  const beforeReplay = useRef<{ view: typeof mapView; stack: readonly Panel[] } | null>(null);
  const startReplay = (day?: string) => {
    Keyboard.dismiss();
    endMeet();
    if (!isReplaying()) {
      beforeReplay.current = { view: mapView, stack: stack.filter(({ kind }) => kind !== "more") };
    }
    openReplay(zone, day);
    setStack([]);
  };
  const leaveReplay = () => {
    const before = beforeReplay.current;
    endReplay();
    if (!before) return;
    setStack(before.stack);
    const { view } = before;
    camera.current?.jumpTo({
      // The same ground without the room a sheet had; of a tilted map only its own centre is known.
      center: view.pitch === 0 ? view.middle : view.center,
      zoom: view.zoom,
      bearing: view.bearing,
      pitch: view.pitch,
      padding: NO_PADDING,
    });
  };

  /** Who is picked to meet halfway, while somebody is picking. */
  const picked = useMeet((state) => state.picked);
  const meeting = picked !== null;
  const state = mapState({ replaying, meeting, footprints: steps !== undefined, calm });
  const footprints = state === "footprints" ? steps : undefined;
  /** The person whose layer it is, when it is somebody else's. */
  const stepsOf = steps === "me" || steps === "all" ? undefined : steps;
  const allPicked = (userIds: readonly string[]) =>
    picked !== null && userIds.length > 0 && userIds.every((id) => picked.includes(id));
  const meet = (userId?: string) => {
    Keyboard.dismiss();
    endReplay();
    startMeet(userId);
    setStack([]);
  };
  /** While friends are picked, a pin picks: the places found before were for others. */
  const pick = (userIds: readonly string[]) => {
    pickToMeet(userIds);
    setStack([]);
  };

  // What is made from the map is for what it is about right now: the friend whose card is open, the
  // place or the point whose sheet is open, else the spot in the middle of what can be seen.
  const me = useMe()?.user;
  const myId = me?.id;
  useCreateSubject(() => {
    if (panel?.kind === "friend" || panel?.kind === "reel")
      return { friend: friends[panel.userId]?.user };
    if (panel?.kind === "place") {
      const { id, name, center } = panel.place;
      // A place whose name is not for others (one's home) is not written into anything.
      return center && mayNamePlace(panel.place, myId)
        ? { here: { lat: center.lat, lng: center.lng, name, placeId: id } }
        : {};
    }
    if (panel?.kind === "point") return { here: { ...panel.point, name: panel.name } };
    if (panel) return {};
    const [lng, lat] = mapView.center;
    return { here: hereOnMap({ lat, lng }, zoom) };
  });

  const closePanel = useCallback(() => {
    Keyboard.dismiss();
    setStack([]);
  }, []);
  const backPanel = useCallback(() => {
    Keyboard.dismiss();
    setStack((open) => open.slice(0, -1));
  }, []);
  useFocusEffect(
    useCallback(() => {
      // The calm map is how the map is kept: back leaves the app from it as from any other.
      if (!panel && (!state || state === "calm")) return;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        if (panel) backPanel();
        else if (replaying) leaveReplay();
        else if (meeting) endMeet();
        else showSteps(undefined);
        return true;
      });
      return () => subscription.remove();
    }, [backPanel, panel, state]),
  );

  // An address can open a panel (`/map?panel=ghost`, as on the web), once.
  const { panel: asked, day } = address;
  useEffect(() => {
    const kind = mapPanel(asked);
    if (!kind) return;
    if (kind === "replay") startReplay(replayDayOf({ day }));
    else if (kind === "meet") meet();
    else if (kind === "calm") setCalm(true);
    else setStack([kind === "sos" ? { kind } : { kind: "me", part: kind }]);
    router.setParams({ panel: undefined, day: undefined });
  }, [asked, day]);

  const mapStyle = useMapStyle();
  // Who is where now: a replay has its own pins, and nothing of now moves under them.
  const pins = replaying ? [] : Object.values(locations).filter(({ position }) => position);
  const ghostChip = ghostChipText(ghost, now, t, i18n.language);
  const selected = panel?.kind === "friend" ? panel.userId : null;
  const inSos = sosUserIds(sos);
  // A replay ends with whatever is about now, and the map stays where that wants it.
  const alarm = Boolean(sos?.mine) || inSos.size > 0;
  const aboutNow = stack.some(({ kind }) => ABOUT_NOW.has(kind));
  useEffect(() => {
    if (!replaying || !(alarm || aboutNow)) return;
    endReplay();
    if (alarm) say(MAP_ANSWERS, "replay.sos");
  }, [replaying, alarm, aboutNow]);
  // Meeting halfway is about now itself: only an SOS ends it.
  useEffect(() => {
    if (!meeting || !alarm) return;
    endMeet();
    say(MAP_ANSWERS, "meet.sos");
  }, [meeting, alarm]);
  const together = gatheringCrowds(replaying ? [] : gatherings, pins, inSos);
  const gathered = membersOf(together);
  /** The stack that is fanned out, by its key. */
  const [fanned, setFanned] = useState<string | null>(null);
  const crowds = crowdsAt(
    pins.filter(({ userId }) => !gathered.has(userId)),
    zoom,
    new Set(selected ? [selected, ...inSos] : inSos),
  );
  // A fan is over with its stack: one that forms again is fanned out by a tap, not by itself.
  if (fanned !== null && !crowds.some(({ key }) => key === fanned)) setFanned(null);
  const fan = crowds.flatMap((crowd) => (crowd.key === fanned ? fannedPins(crowd) : []));
  const crowded = new Set([...gathered, ...membersOf(crowds)]);
  // Who is lower on the screen is in front, so no pin's words lie on a face.
  const place = projector({ ...mapView, center: mapView.middle }, mapSize.width, mapSize.height);
  const rowOf = ({ position }: geo.FriendLocation) => (position ? place(position).y : 0);
  const alone = pins
    .filter((location) => !crowded.has(location.userId))
    .sort((a, b) => rowOf(a) - rowOf(b));
  const readAloud = useScreenReader();

  // A sheet about something on the map leaves room for its pin under the status line, which would
  // cover it. The line has its room whether or not anything is in it, so an SOS that starts covers
  // nothing.
  const pinRoom = {
    top: insets.top + HUD_TOP + titleTop + lineTop + lineRoom + PIN_GAP + pinHeight,
    bottom: overlayBottom + SHEET_GAP + PIN_GAP,
  };
  // On a wide window the card stands at the left, up to the title: what it is about is beside it.
  const { widthClass, width, fold } = useLayout();
  const side = sideOf(width, fold);
  const aside = widthClass !== "compact";
  /** A card is open whose pin comes to be under the status line, or which stands there itself. */
  const overPin = panel !== null && (aside || WITH_PIN.has(panel.kind));
  /** Something stands under the row of stories: in the status line, or the way to the happenings. */
  const lineFilled = useRef(false);
  const listed = useRef(false);
  listed.current = readAloud && !overPin;
  const stories = useDayRowOver(useCallback(() => lineFilled.current || listed.current, []));
  const titleAt = insets.top + HUD_TOP + titleTop;
  const [line, setLine] = useState<Cover | null>(null);
  const covered = [
    { top: 0, right: mapSize.width, bottom: titleAt },
    ...[stories.ends, line].flatMap((cover) =>
      cover
        ? {
            top: titleAt + cover.top,
            right: insets.left + TITLE_LEFT + cover.right,
            bottom: titleAt + cover.bottom,
          }
        : [],
    ),
  ];
  const asideWidth = Math.min(SIDE_SHEET, side.width - 16);
  const asideMax = Math.min(
    640,
    Math.max(MIN_SHEET, mapSize.height - pinRoom.top + pinHeight - pinRoom.bottom),
  );
  // With the phone half open like a laptop a card stays on the half that lies down.
  const underFold =
    fold?.runs === "across"
      ? Math.max(0, mapSize.height - fold.end - pinRoom.bottom)
      : Number.POSITIVE_INFINITY;
  const sheetMax = Math.min(
    aside ? asideMax : Math.min(480, mapSize.height * 0.52 || 400),
    underFold,
  );
  // As on the web: a third of the screen, the bar over its foot included.
  const sheetPeek = Math.max(MIN_PEEK, mapSize.height * 0.3 - pinRoom.bottom);
  const pinSheetMax = aside
    ? sheetMax
    : Math.min(
        sheetMax,
        Math.max(MIN_SHEET, mapSize.height - pinRoom.top - PIN_NAME - pinRoom.bottom),
      );
  /** What a card about a pin takes from the map around it. */
  const cardRoom = aside
    ? { top: 0, right: 0, bottom: 0, left: side.left + insets.left + 8 + asideWidth }
    : { top: pinRoom.top, right: 0, bottom: pinRoom.bottom + pinSheetMax + PIN_NAME, left: 0 };
  // With a sheet about several places (a trip's way, the friends in a group) they share what it leaves,
  // under the status line where the screen has the height for it.
  const severalTop = pinRoom.top - pinHeight;
  const severalSheetMax = aside
    ? sheetMax
    : Math.min(
        sheetMax,
        Math.max(MIN_SHEET, mapSize.height - severalTop - pinRoom.bottom - SEVERAL_ROOM),
      );
  const focus = (lng: number, lat: number, withSheet = false) => {
    setOff();
    if (!mapLoaded.current) sentTo.current = [lng, lat, withSheet];
    const to = {
      center: [lng, lat] as [number, number],
      zoom: STREETS_ZOOM,
      padding: withSheet ? cardRoom : NO_PADDING,
    };
    if (still) return camera.current?.jumpTo(to);
    const screen = Math.max(mapSize.width, mapSize.height, width);
    const duration = flightMs(looksAt.current, { lng, lat, zoom: STREETS_ZOOM }, screen);
    camera.current?.flyTo({ ...to, duration });
  };
  const openFriend = (
    userId: string,
    theirSos = sos?.friends.find(({ user }) => user?.id === userId),
    open = setPanel,
  ) => {
    Keyboard.dismiss();
    open({ kind: "friend", userId, sos: theirSos });
    const position = locations[userId]?.position;
    if (position) focus(position.lng, position.lat, true);
  };
  const openGathering = ({ id, center }: geo.Gathering) => {
    Keyboard.dismiss();
    setPanel({ kind: "gathering", id });
    if (center) focus(center.lng, center.lat, true);
  };
  const openFound = (found: FoundSubject) => {
    endReplay();
    switch (found.kind) {
      case "friend":
        return openFriend(found.userId, found.sos);
      case "meet": {
        meet(found.userId);
        const position = locations[found.userId]?.position;
        if (position) focus(position.lng, position.lat);
        return;
      }
      case "reel":
        return setPanel({ kind: "reel", userId: found.userId });
      case "mySos":
        return setPanel({ kind: "sos" });
      case "gathering":
        return openGathering(found.gathering);
      case "group":
        setFriendSearch("");
        return setPanel({ kind: "list", memberIds: found.userIds, group: true });
      case "place": {
        const { center } = found.place;
        setPanel({ kind: "place", place: found.place });
        if (center) focus(center.lng, center.lat, true);
        return;
      }
      case "post":
        setPanel({
          kind: "post",
          thing: found.thing,
          post: found.post,
          spot: { point: found.point, emoji: found.thing.emoji },
        });
        focus(found.point.lng, found.point.lat, true);
        return;
      case "plan": {
        const { plan, point } = found;
        setPanel({
          kind: "flag",
          flag: { kind: "plan", id: plan.id },
          title: plan.title,
          spot: { point, emoji: planMark(plan) },
        });
        focus(point.lng, point.lat, true);
        return;
      }
      case "drop":
        setPanel({ kind: "drop", id: found.drop.id });
        focus(found.point.lng, found.point.lat, true);
        return;
      case "at":
        setPanel({ kind: "point", point: found.point, name: found.name });
        focus(found.point.lng, found.point.lat, true);
    }
  };
  const seeking = useMapSubject({
    shown: selected ? [selected] : (panel?.kind === "list" && panel.memberIds) || [],
    onFound: (found) => openFound(found),
    onAnswered: () => opensAtOwn(),
    onPins: (userIds) => showPins(pins.filter(({ userId }) => userIds.includes(userId))),
  });
  /** To the person, where the map was not left anywhere and an address does not lead elsewhere. */
  const opensAtOwn = () => {
    if (seeksOwn.current && own && !seeking.current) focus(own.lng, own.lat);
    else arrived();
  };
  useEffect(opensAtOwn, [own !== null, awaitsOwn]);
  /** These pins, above the sheet that lists them. */
  const showPins = (seen: geo.FriendLocation[]) => showBounds(boundsOf(seen), pinHeight);
  /** All of this ground, with room for what stands `above` its northern edge. */
  const showBounds = (
    [west, south, east, north]: readonly [number, number, number, number],
    above = 0,
  ) => {
    // Closer together than this, their streets are looked at, not their doorsteps.
    if (Math.max(east - west, north - south) < 0.004)
      return focus((west + east) / 2, (south + north) / 2, true);
    setOff();
    const bottom = pinRoom.bottom + (aside ? 0 : severalSheetMax);
    camera.current?.fitBounds([west, south, east, north], {
      padding: {
        top: Math.min(severalTop, mapSize.height - bottom - SEVERAL_ROOM) + above,
        right: insets.right + 80,
        bottom,
        left: cardRoom.left + 48,
      },
      duration: 600,
    });
  };
  const openMeet = (middle: Middle) => {
    setPanel({ kind: "meet", middle });
    showBounds(boundsOfPoints(middle.points), pinHeight);
  };
  const openFlag = ({ flag, title, at }: Happening, open: typeof setPanel) => {
    if (!flag) return;
    open({ kind: "flag", flag, title });
    if (at !== "pin") focus(at.lng, at.lat, true);
  };
  const openDrop = ({ drop, at }: Happening, open: typeof setPanel) => {
    if (!drop) return;
    open({ kind: "drop", id: drop.id });
    if (at !== "pin") focus(at.lng, at.lat, true);
  };
  const openRecap = (thing: Happening, open: typeof setPanel) => {
    if (!thing.way) return;
    open({ kind: "recap", thing });
    showBounds(boundsOfPoints(thing.way.points));
  };
  const opening = (open: typeof setPanel): OpensOnMap => ({
    onPost: (thing) =>
      thing.post &&
      open({
        kind: "post",
        thing,
        post: thing.post,
        spot: thing.at === "pin" ? undefined : { point: thing.at, emoji: thing.emoji },
      }),
    onFlag: (thing) => openFlag(thing, open),
    onDrop: (thing) => openDrop(thing, open),
    onRecap: (thing) => openRecap(thing, open),
    onReel: (userId) => setPanel({ kind: "reel", userId }),
  });
  /** Tapped on the map, a thing takes the place of what is open; from a line of a sheet, back leads there again. */
  const opens = opening(setPanel);
  const opensFromSheet = opening(pushPanel);
  const openDrawn = useOpenDrawn({
    ...opens,
    onList: (ids) => setPanel({ kind: "happenings", ids }),
  });
  const openList = () => {
    setFriendSearch("");
    setPanel({ kind: "list" });
  };
  const openCrowd = ({ key, lng, lat, members, partsAt }: Crowd) => {
    if (key === fanned) return setFanned(null);
    const open = openStack({ count: members.length, partsAt }, CLOSEST_ZOOM);
    if (open.kind === "fan") return setFanned(key);
    setOff();
    camera.current?.easeTo({
      center: [lng, lat],
      zoom: open.zoom,
      duration: 600,
      padding: NO_PADDING,
    });
  };

  const showEveryone = () => {
    const points: MapPoint[] = pins.flatMap(({ position }) => (position ? [position] : []));
    if (own) points.push(own);
    showAll(points, 84 + (state ? barHeight + SHEET_GAP : 0));
  };

  /** Brings all of these into view, clear of what floats over the map: at its foot the row of friends, or what is as high as `foot`. */
  const showAll = (points: readonly MapPoint[], foot = 84) => {
    if (points.length === 0) return;
    const west = Math.min(...points.map(({ lng }) => lng));
    const east = Math.max(...points.map(({ lng }) => lng));
    const south = Math.min(...points.map(({ lat }) => lat));
    const north = Math.max(...points.map(({ lat }) => lat));
    if (west === east && south === north) {
      focus(west, south);
      return;
    }
    // Leave room for the pins and their bubbles under the status line, the round buttons and the
    // bottom toolbar.
    const side = Math.min(48, mapSize.width / 6);
    const right = Math.min(insets.right + 96, mapSize.width / 4);
    const vertical = Math.min(pinRoom.top, mapSize.height * 0.4);
    setOff();
    camera.current?.fitBounds([west, south, east, north], {
      padding: {
        top: vertical,
        right,
        bottom: Math.min(overlayBottom + foot, mapSize.height / 3),
        left: side,
      },
      duration: 600,
    });
  };

  /** The ground of a day that is played, in what the bar leaves of the map. */
  const showDay = ({ points }: Replay) => {
    const [west, south, east, north] = boundsOfPoints(points);
    // Closer together than this, their streets are looked at, not their doorsteps.
    if (points.length > 0 && Math.max(east - west, north - south) < 0.004)
      return focus((west + east) / 2, (south + north) / 2);
    showAll(points, barHeight + SHEET_GAP);
  };
  /** The first time a day is there: unless the map shows it already. */
  const onDay = (replay: Replay) => {
    const { middle: center, zoom, bearing } = mapView;
    const project = projector({ center, zoom, bearing }, mapSize.width, mapSize.height);
    const stays = showsDay(replay, zoom, (point) => {
      const { x, y } = project(point);
      return (
        x > 0 &&
        x < mapSize.width &&
        y > insets.top + HUD_TOP + titleTop &&
        y < mapSize.height - overlayBottom - barHeight
      );
    });
    if (!stays) showDay(replay);
  };
  // Beside a sheet that stands at the left the bar keeps its place, as on the web.
  const barBeside = aside && width - insets.right - cardRoom.left - 2 * SHEET_GAP >= MIN_BAR;

  // On a cold start an SOS is answered before the friends are read: it names its sender itself.
  const panelFriend =
    panel?.kind === "friend"
      ? (friends[panel.userId] ??
        (panel.sos && inSos.has(panel.userId)
          ? create(social.FriendSchema, { user: panel.sos.user })
          : undefined))
      : undefined;
  const gathering =
    panel?.kind === "gathering" ? gatherings.find(({ id }) => id === panel.id) : undefined;
  const walker = useQuery({
    ...personQuery(profileClient, stepsOf ?? ""),
    enabled: stepsOf !== undefined,
  }).data?.profile?.user;
  const dropHead = useDropHead(panel?.kind === "drop" ? panel.id : undefined);
  const reelHead = useReelHead(panel?.kind === "reel" ? panel.userId : undefined);
  const panelTitle = {
    drop: dropHead.title,
    gathering: gathering
      ? t("gathering.count", { count: gathering.members.length })
      : t(notRead(gatheringsRead) ? "gathering.members" : "gathering.over"),
    place: panel?.kind === "place" ? panel.place.name : "",
    point: (panel?.kind === "point" && panel.name) || t("spot.title"),
    post: panel?.kind === "post" ? t(`happenings.kinds.${panel.thing.kind}`) : "",
    flag: panel?.kind === "flag" ? panel.title : "",
    recap: panel?.kind === "recap" ? t("recap.title", { name: nameOf(panel.thing) }) : "",
    friend: panelFriend?.user
      ? friendName(panelFriend)
      : t(notRead(friendsRead) ? "list.title" : "friend.gone"),
    sos: t("sos.title"),
    list: t("list.title"),
    happenings: t(replaying ? "replay.things" : "happenings.title"),
    reel: reelHead.title,
    me: nameOf({ user: me }) || t("you"),
    meet: t("meet.places"),
    turf: t("turf.knows"),
    footprints: stepsOf
      ? t("footprints:friend.title", { name: nameOf({ user: walker }) })
      : t("footprints.title"),
    more: t("controls.more"),
  };
  const panelEmojis: Partial<Record<Panel["kind"], string>> = {
    footprints: "👣",
    gathering: gathering && (gathering.atPrivatePlace ? "🏠" : "🔥"),
    meet: "🎯",
    turf: "🗺️",
  };
  const panelEmoji = panel && panelEmojis[panel.kind];
  const listMemberIds = panel?.kind === "list" ? panel.memberIds : undefined;
  const panelUser = panelFriend?.user;
  const subtitles: Partial<Record<Panel["kind"], string>> = {
    friend: panelUser && handleOf({ user: panelUser }),
    drop: dropHead.subtitle,
    list:
      !listMemberIds && Object.keys(friends).length > 0
        ? t("list.count", { shown: pins.length, total: Object.keys(friends).length })
        : undefined,
    meet: t("meet.fair"),
    turf:
      panel?.kind === "turf" && panel.spot.mine && panel.spot.friends.length > 0
        ? t("turf.mine")
        : undefined,
    reel: t("stories.subtitle"),
    gathering:
      gathering &&
      [
        gathering.placeName,
        t("gathering.since", {
          duration: compactDuration(i18n.language, now - toMillis(gathering.startedAt)),
        }),
      ]
        .filter(Boolean)
        .join(" · "),
    me: panel?.kind === "me" ? t(ME_SUBTITLES[panel.part]) : undefined,
  };
  const ownPin = !replaying && own && me && (
    <Marker
      key="own"
      id="own"
      lngLat={[own.lng, own.lat]}
      anchor="bottom"
      style={{ zIndex: sos?.mine ? LAYERS.sos : LAYERS.own }}
    >
      <OwnPin
        user={me}
        sos={Boolean(sos?.mine)}
        hidden={ghostChip !== null}
        onPress={() => openMe("sharing")}
      />
    </Marker>
  );

  return (
    <Animated.View
      className="flex-1 bg-bg"
      style={shaken}
      testID="map-screen"
      onLayout={({ nativeEvent: { layout } }) =>
        setMapSize({ width: layout.width, height: layout.height })
      }
    >
      <MapLibre
        style={{ flex: 1 }}
        mapStyle={mapStyle}
        attribution
        // The credit stands above such a bar, which is there as long as the state is.
        attributionPosition={{
          bottom: overlayBottom + (state ? barHeight + SHEET_GAP : 0),
          left: 8,
        }}
        logo={false}
        compass={false}
        onPress={({ nativeEvent: { lngLat } }) => {
          setFanned(null);
          // A tap beside another sheet only closes that one.
          const spot =
            footprints === "all" && (!panel || panel.kind === "turf")
              ? useLayerSays.getState().find?.({ lng: lngLat[0], lat: lngLat[1] })
              : undefined;
          if (spot) setPanel({ kind: "turf", spot });
          else closePanel();
        }}
        onDidFinishLoadingMap={() => {
          // Again whenever the style changes; only the first time is something owed.
          mapLoaded.current = true;
          if (sentTo.current) focus(...sentTo.current);
          arrived();
          sentTo.current = null;
        }}
        // The map stays where it is: what was pressed is under the finger.
        onLongPress={({ nativeEvent: { lngLat } }) => {
          Keyboard.dismiss();
          setPanel({ kind: "point", point: pressedPoint(lngLat[0], lngLat[1]) });
        }}
        // Quarter steps: the stacks are worked out again when the zoom moved enough to matter.
        onRegionIsChanging={({ nativeEvent: { center, zoom, userInteraction } }) => {
          looksAt.current = { lng: center[0], lat: center[1], zoom };
          if (userInteraction) seeksOwn.current = false;
          setZoom(Math.round(zoom * 4) / 4);
        }}
        onDidFailLoadingMap={() => {
          mapLoaded.current = true;
          arrived();
        }}
        onRegionDidChange={({ nativeEvent: view }) => {
          looksAt.current = { lng: view.center[0], lat: view.center[1], zoom: view.zoom };
          if (view.userInteraction) seeksOwn.current = false;
          if (mapLoaded.current) flying.current = false;
          arrived();
          // What only stands in until their place is known is not where they left it.
          if (mapLoaded.current && !seeksOwn.current)
            keepWhereItIs({ center: middleOf(view.bounds), zoom: view.zoom });
          setZoom(Math.round(view.zoom * 4) / 4);
          setAtRest({ bounds: view.bounds as ViewAtRest["bounds"], zoom: view.zoom });
          setMapView({
            center: view.center,
            zoom: view.zoom,
            bearing: view.bearing,
            pitch: view.pitch,
            middle: middleOf(view.bounds),
            area: areaOf({
              west: view.bounds[0],
              south: view.bounds[1],
              east: view.bounds[2],
              north: view.bounds[3],
            }),
          });
        }}
      >
        <Camera ref={camera} initialViewState={{ center: start.center, zoom: start.zoom }} />
        {footprints && atRest && (
          <Suspense>
            <FootprintsLayer
              of={footprints}
              view={atRest}
              onTop={({ lat, lng }) => {
                setOff();
                camera.current?.easeTo({ center: [lng, lat], zoom: 8, duration: 600 });
              }}
            />
          </Suspense>
        )}
        {zoom >= PLACES_ZOOM && (
          <PlacesLayer
            opened={panel?.kind === "place" ? panel.place.id : undefined}
            onOpen={(place) => setPanel({ kind: "place", place })}
          />
        )}
        <HappeningsLayer
          // Of a stack that is fanned out, each has a pin of their own.
          pins={[
            ...alone,
            ...fan.map(({ location: { userId }, spot, offset }) => ({
              userId,
              position: spot,
              offset,
            })),
          ]}
          crowds={[...crowds.filter(({ key }) => key !== fanned), ...together]}
          own={own}
          view={{ center: mapView.middle, zoom, bearing: mapView.bearing }}
          size={mapSize}
          covered={covered}
          pinHeight={pinHeight}
          onOpen={openDrawn}
        />
        {replaying ? <Travellers /> : <TripLayer />}
        {panel?.kind === "meet" && <MeetLayer middle={panel.middle} />}
        {recap && <RecapLayer key={recap.id} thing={recap} />}
        {/* A friend in the same place is over me, unless it is me who needs help. */}
        {!sos?.mine && ownPin}
        {crowds.map((crowd) => (
          <Marker
            key={crowd.key}
            id={`crowd-${crowd.key}`}
            lngLat={[crowd.lng, crowd.lat]}
            style={{ zIndex: crowd.key === fanned ? LAYERS.fanned : LAYERS.stack }}
          >
            <CrowdPin
              members={crowd.members.map((member) => friends[member.userId]?.user)}
              label={t("cluster.label", { count: crowd.members.length })}
              expanded={crowd.key === fanned}
              picked={allPicked(crowd.members.map(({ userId }) => userId))}
              onPress={() => openCrowd(crowd)}
            />
          </Marker>
        ))}
        {together.map(({ key, gathering, members, lng, lat }) => (
          <Marker key={key} id={key} lngLat={[lng, lat]} style={{ zIndex: LAYERS.gathering }}>
            <GatheringPin
              members={gathering.members.flatMap(({ user }) => (user ? [user] : []))}
              party={!gathering.atPrivatePlace}
              picked={allPicked(members.map(({ userId }) => userId))}
              onPress={() =>
                meeting ? pick(members.map(({ userId }) => userId)) : openGathering(gathering)
              }
            />
          </Marker>
        ))}
        {[
          ...alone.map((location, rank) => ({
            location,
            rank,
            spot: location.position,
            offset: undefined,
          })),
          // Over whoever else is there.
          ...fan.map((one) => ({ ...one, rank: alone.length + one.rank })),
        ].map(({ location, rank, spot, offset }) => (
          <Marker
            key={location.userId}
            id={`friend-${location.userId}`}
            lngLat={[spot?.lng ?? 0, spot?.lat ?? 0]}
            anchor="bottom"
            offset={offset}
            // Whoever needs help is drawn over everybody else.
            style={{ zIndex: inSos.has(location.userId) ? LAYERS.sos : LAYERS.pin + rank }}
          >
            <FriendPin
              friend={friends[location.userId]}
              location={location}
              online={Boolean(online[location.userId])}
              now={now}
              sos={inSos.has(location.userId)}
              marks={marks[location.userId]}
              picked={meeting ? allPicked([location.userId]) : undefined}
              named={pinsNamed(zoom) || offset !== undefined || selected === location.userId}
              onPress={() => (meeting ? pick([location.userId]) : openFriend(location.userId))}
              onHeight={setPinHeight}
            />
          </Marker>
        ))}
        {sos?.mine && ownPin}
        {panel?.kind === "place" ? (
          <LinkedPoint at={panel.place.center} place={panel.place} />
        ) : (
          panel?.kind === "point" && <LinkedPoint at={panel.point} />
        )}
        {panel?.kind === "flag" && <ThingPoint id={panel.flag.id} spot={panel.spot} />}
        {panel?.kind === "post" && <ThingPoint id={panel.post.id} spot={panel.spot} />}
        <PlayingPin />
        <HappeningEcho {...opens} />
        <HappeningPops width={mapSize.width} {...opens} />
      </MapLibre>
      <HappeningsSync area={mapView.area} />
      <Echoes busy={panel !== null} />
      <EffectsLayer
        view={{ center: mapView.middle, zoom, bearing: mapView.bearing }}
        size={mapSize}
        foot={overlayBottom}
        pinHeight={pinHeight}
        onShake={shake}
      />

      <StandsOnTop
        pointerEvents="box-none"
        className="absolute items-stretch gap-2"
        style={{
          top: insets.top + HUD_TOP,
          left: insets.left,
          // The buttons are on the other side of an upright fold: this column ends before it.
          right: fold?.runs === "down" ? width - fold.start + 8 : insets.right + 64,
        }}
      >
        {/* The app's one search field, in the web's place: it also finds the places around here. */}
        <Pressable
          testID="map-search"
          accessibilityRole="search"
          onPress={() => {
            const [lng, lat] = mapView.center;
            router.push({ pathname: "/search", params: { near: nearParam({ lat, lng }) } });
          }}
          className="ml-4 h-12 flex-row items-center gap-3 rounded-full bg-surface/85 px-4 active:bg-surface-2"
          style={sticker(theme.colors, "sm")}
        >
          <Search size={20} color={theme.colors["ink-soft"]} />
          <Text className="flex-1 font-bold text-ink-soft" numberOfLines={1}>
            {t("common:hub.search")}
          </Text>
        </Pressable>
        {/* マップ's sub-pages, as on the web: あしあと, りれき, 場所. */}
        <SectionSwitcher parent="map" path={steps ? "/footprints" : "/map"} onMap />
        <View
          pointerEvents="box-none"
          className="gap-2"
          style={{ marginLeft: TITLE_LEFT }}
          onLayout={({ nativeEvent: { layout } }) => setTitleTop(layout.y)}
        >
          <MapTitle center={opened ? mapView.center : null} zoom={mapView.zoom} />
          {stories.row}
          <StatusLine
            held={stories.held}
            filled={lineFilled}
            arrived={stories.arrived}
            onArrived={stories.show}
            now={now}
            ghost={ghostChip}
            inRoom={overPin}
            onFriend={(theirs) => theirs.user && openFriend(theirs.user.id, theirs)}
            onPart={openMe}
            onTop={setLineTop}
            onCovers={setLine}
          />
          {readAloud && !overPin && !stories.held && (
            <StatusPill
              testID="happenings-list"
              icon={<Sparkles size={14} color={theme.colors.ink} />}
              label={t("happenings.title")}
              onPress={() => setPanel({ kind: "happenings" })}
            />
          )}
        </View>
      </StandsOnTop>

      <StandsOnTop
        beside
        pointerEvents="box-none"
        className="absolute gap-2"
        style={{ top: insets.top + HUD_TOP, right: insets.right + 16 }}
        accessibilityRole="toolbar"
        accessibilityLabel={t("controls.label")}
      >
        <NotificationsBell />
        <MapAction
          testID="map-friend-list"
          label={t("list.title")}
          icon={<Users size={20} color={theme.colors.ink} />}
          onPress={openList}
        />
        <MapAction
          testID="map-recenter"
          label={t("recenter")}
          icon={<LocateFixed size={20} color={theme.colors.ink} />}
          disabled={!own}
          onPress={() => own && focus(own.lng, own.lat)}
        />
        <MapAction
          testID="map-show-everyone"
          label={t("showEveryone")}
          icon={<Text className="text-lg">🌏</Text>}
          disabled={!replaying && !own && pins.length === 0}
          onPress={() => {
            closePanel();
            const { replay } = useReplay.getState();
            if (replay) showDay(replay);
            else showEveryone();
          }}
        />
        <MapAction
          testID="map-ghost"
          label={t("ghost.title")}
          icon={<Ghost size={20} color={ghostChip ? theme.colors["on-brand"] : theme.colors.ink} />}
          active={Boolean(ghostChip)}
          onPress={() => openMe("ghost")}
        />
        <MapAction
          testID="map-more"
          label={t("controls.more")}
          icon={<Ellipsis size={20} color={theme.colors.ink} />}
          // Over what is open: a replay that is started from it leads back there.
          onPress={() =>
            setStack((open) => [...open.filter(({ kind }) => kind !== "more"), { kind: "more" }])
          }
        />
        {isTurned(mapView) && (
          <MapAction
            testID="map-north"
            label={t("controls.north")}
            icon={
              // The icon's needle points up to the right.
              <View style={{ transform: [{ rotate: `${-mapView.bearing - 45}deg` }] }}>
                <Compass size={20} color={theme.colors.ink} />
              </View>
            }
            onPress={() =>
              camera.current?.easeTo({
                center: mapView.center,
                bearing: 0,
                pitch: 0,
                duration: 400,
              })
            }
          />
        )}
      </StandsOnTop>

      <View
        pointerEvents="box-none"
        className="absolute inset-x-0"
        style={{ bottom: overlayBottom }}
      >
        {/* Over the bar of a state that leaves the map live. */}
        {/* Friends that are not read are not "no friends". */}
        {!panel && !replaying && !meeting && !notRead(friendsRead) && (
          <View pointerEvents="box-none" style={{ paddingBottom: state ? SHEET_GAP : 0 }}>
            <FriendCarousel
              friends={friends}
              pins={pins}
              online={online}
              ghost={ghost}
              now={now}
              onPick={(userId) => openFriend(userId)}
            />
          </View>
        )}
        <View
          pointerEvents="box-none"
          style={{
            marginLeft:
              (aside ? (barBeside ? cardRoom.left : side.left + insets.left) : insets.left) + 8,
            marginRight: insets.right + 8,
            maxWidth: MAX_BAR,
          }}
        >
          <ReplayDay
            reading={panel !== null}
            beside={barBeside}
            onDay={onDay}
            onHeight={setBarHeight}
            onClose={leaveReplay}
          />
          {(!panel || barBeside) &&
            (state === "meet" ? (
              <MeetBar onHeight={setBarHeight} onFind={openMeet} />
            ) : footprints ? (
              <FootprintsBar
                of={footprints}
                onOf={showSteps}
                onNumbers={() => setPanel({ kind: "footprints", part: "record" })}
                onHeight={setBarHeight}
                onLeave={() => showSteps(undefined)}
              />
            ) : (
              state === "calm" && <CalmBar onHeight={setBarHeight} />
            ))}
        </View>
      </View>

      {panel && (
        <KeyboardAvoidingView
          enabled={TYPED_IN.has(panel.kind)}
          pointerEvents="box-none"
          className="absolute inset-x-0 top-0"
          style={{ bottom: overlayBottom }}
        >
          <View
            pointerEvents="box-none"
            className="mt-auto shrink"
            style={{
              paddingBottom: SHEET_GAP,
              marginLeft: (aside ? side.left : 0) + insets.left + 8,
              ...(aside ? { width: asideWidth } : { marginRight: insets.right + 8 }),
            }}
          >
            <MapSheet
              key={panel.kind}
              title={panelTitle[panel.kind]}
              subtitle={
                panel.kind === "recap" ? (
                  <RecapFigures key={panel.thing.id} thing={panel.thing} />
                ) : (
                  subtitles[panel.kind]
                )
              }
              leading={
                panel.kind === "place" ? (
                  <PlaceBubble place={panel.place} />
                ) : panel.kind === "point" ? (
                  <PointBubble />
                ) : panel.kind === "flag" ? (
                  <FlagFace key={panel.flag.id} flag={panel.flag} />
                ) : panel.kind === "me" ? (
                  <UserFace link={false} user={me} size="md" outlined />
                ) : panelEmoji ? (
                  <Text allowFontScaling={false} className="text-3xl">
                    {panelEmoji}
                  </Text>
                ) : panel.kind === "drop" ? (
                  <UserFace link={false} user={dropHead.author} size="md" outlined />
                ) : panel.kind === "recap" ? (
                  <UserFace link={false} user={panel.thing.user} size="md" outlined />
                ) : panel.kind === "reel" ? (
                  reelHead.user && <UserFace link={false} user={reelHead.user} size="md" outlined />
                ) : (
                  panelUser && (
                    <Pressable
                      testID="friend-card-profile"
                      accessibilityRole="link"
                      accessibilityLabel={`${panelTitle.friend} · ${t("actions.profile")}`}
                      onPress={() =>
                        router.push({
                          pathname: "/u/[handle]",
                          params: { handle: panelUser.handle },
                        })
                      }
                      className="active:opacity-70"
                    >
                      <UserFace
                        link={false}
                        user={panelUser}
                        size="md"
                        outlined
                        online={Boolean(online[panelUser.id])}
                      />
                    </Pressable>
                  )
                )
              }
              maxHeight={
                panel.kind === "recap" ||
                panel.kind === "meet" ||
                (panel.kind === "list" && panel.group)
                  ? severalSheetMax
                  : WITH_PIN.has(panel.kind)
                    ? pinSheetMax
                    : sheetMax
              }
              peek={aside ? undefined : sheetPeek}
              tall={TALL.has(panel.kind)}
              tabs={
                panel.kind === "me" ? (
                  <MeTabs now={now} part={panel.part} onPart={turnMe} />
                ) : (
                  panel.kind === "footprints" &&
                  !stepsOf && <NumbersTabs part={panel.part} onPart={turnNumbers} />
                )
              }
              view={
                panel.kind === "me"
                  ? panel.part
                  : panel.kind === "footprints"
                    ? (stepsOf ?? panel.part)
                    : undefined
              }
              startsAt={read.get(panel)}
              startsLow={low.has(panel)}
              onScroll={(y) => read.set(panel, y)}
              onRest={(isLow) => (isLow ? low.add(panel) : low.delete(panel))}
              onBack={stack.length > 1 ? backPanel : undefined}
              onClose={closePanel}
            >
              {panel.kind === "happenings" ? (
                <HappeningsPanel
                  key={panel.ids?.join()}
                  ids={panel.ids}
                  onEmpty={closePanel}
                  {...opensFromSheet}
                />
              ) : panel.kind === "flag" ? (
                <FlagCard key={panel.flag.id} flag={panel.flag} />
              ) : panel.kind === "meet" ? (
                <MeetPanel middle={panel.middle} onGone={closePanel} />
              ) : panel.kind === "footprints" ? (
                stepsOf ? (
                  <PersonNumbers key={stepsOf} userId={stepsOf} />
                ) : (
                  <MyNumbers part={panel.part} onPart={turnNumbers} onPerson={showSteps} />
                )
              ) : panel.kind === "turf" ? (
                <TurfPanel spot={panel.spot} />
              ) : panel.kind === "recap" ? (
                <RecapPanel
                  key={panel.thing.id}
                  thing={panel.thing}
                  onGone={closePanel}
                  {...opensFromSheet}
                />
              ) : panel.kind === "reel" ? (
                <ReelPanel
                  key={panel.userId}
                  userId={panel.userId}
                  now={now}
                  room={pinSheetMax}
                  onMove={(lng, lat) => focus(lng, lat, true)}
                  // Played from a friend's card, it leads back there.
                  onDone={stack.length > 1 ? backPanel : closePanel}
                />
              ) : panel.kind === "friend" ? (
                <>
                  {panel.sos && panelFriend && (
                    <SosAnswer sos={panel.sos} friend={panelFriend} now={now} />
                  )}
                  {!panelFriend && notRead(friendsRead) ? (
                    <NotRead compact query={friendsRead} namespace="map" />
                  ) : (
                    <FriendCard
                      friend={panelFriend}
                      location={locations[panel.userId]}
                      marks={marks[panel.userId]}
                      now={now}
                      onReel={() => pushPanel({ kind: "reel", userId: panel.userId })}
                      onGhost={() => pushPanel({ kind: "me", part: "ghost" })}
                    />
                  )}
                </>
              ) : panel.kind === "list" && notRead(friendsRead) ? (
                <NotRead compact query={friendsRead} namespace="map" />
              ) : panel.kind === "list" ? (
                <FriendList
                  friends={
                    listMemberIds
                      ? Object.fromEntries(
                          Object.entries(friends).filter(([id]) => listMemberIds.includes(id)),
                        )
                      : friends
                  }
                  locations={
                    listMemberIds
                      ? pins.filter(({ userId }) => listMemberIds.includes(userId))
                      : pins
                  }
                  online={online}
                  now={now}
                  ghost={ghost}
                  includeUnlocated={!listMemberIds || Boolean(panel.group)}
                  ofGroup={panel.group}
                  search={friendSearch}
                  onSearch={setFriendSearch}
                  onPick={(userId) => openFriend(userId, undefined, pushPanel)}
                />
              ) : panel.kind === "gathering" ? (
                <GatheringPanel
                  gathering={gathering}
                  read={gatheringsRead}
                  now={now}
                  onFriend={(userId) => openFriend(userId, undefined, pushPanel)}
                />
              ) : panel.kind === "place" ? (
                <PlaceSpot
                  key={panel.place.id}
                  place={panel.place}
                  onGone={closePanel}
                  {...opensFromSheet}
                />
              ) : panel.kind === "point" ? (
                <PointSpot
                  key={`${panel.point.lat},${panel.point.lng}`}
                  point={panel.point}
                  called={panel.name}
                  {...opensFromSheet}
                />
              ) : panel.kind === "post" ? (
                <PostCard
                  key={panel.post.id}
                  thing={panel.thing}
                  post={panel.post}
                  onGone={closePanel}
                />
              ) : panel.kind === "drop" ? (
                <DropPanel
                  key={panel.id}
                  id={panel.id}
                  onSharing={() => pushPanel({ kind: "me", part: "sharing" })}
                  onGone={closePanel}
                />
              ) : panel.kind === "me" ? (
                <MePanel
                  now={now}
                  part={panel.part}
                  onPart={turnMe}
                  onReel={(userId) => pushPanel({ kind: "reel", userId })}
                  onShow={(points) => {
                    closePanel();
                    showAll(points);
                  }}
                />
              ) : panel.kind === "sos" ? (
                <SosPanel />
              ) : (
                <View className="gap-1">
                  <MoreRow testID="map-sos" danger onPress={() => setPanel({ kind: "sos" })}>
                    {t("sos.title")}
                  </MoreRow>
                  <MoreRow testID="map-replay" onPress={() => startReplay()}>
                    {t("replay.open")}
                  </MoreRow>
                  <MoreRow testID="map-meet" onPress={() => meet()}>
                    {t("meet.open")}
                  </MoreRow>
                  <MoreRow
                    testID="map-turf"
                    onPress={() => {
                      closePanel();
                      showSteps(steps === "all" ? undefined : "all");
                    }}
                  >
                    {t(steps === "all" ? "turf.hide" : "turf.show")}
                  </MoreRow>
                  <MoreRow
                    testID="map-calm"
                    onPress={() => {
                      closePanel();
                      // It is what the map is without あしあと over it.
                      if (!calm) showSteps(undefined);
                      setCalm(!calm);
                    }}
                  >
                    {t(calm ? "calm.end" : "calm.start")}
                  </MoreRow>
                </View>
              )}
            </MapSheet>
          </View>
        </KeyboardAvoidingView>
      )}
    </Animated.View>
  );
}

/** One entry of もっと. */
function MoreRow({
  children,
  onPress,
  danger = false,
  testID,
}: {
  children: string;
  onPress(): void;
  danger?: boolean;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      className="min-h-12 flex-row items-center justify-between rounded-control px-3 active:bg-surface-2"
      accessibilityRole="button"
      onPress={onPress}
    >
      <Text className={`font-bold ${danger ? "text-danger" : "text-ink"}`}>{children}</Text>
      <ChevronRight size={18} color={colors["ink-soft"]} />
    </Pressable>
  );
}

function MapAction({
  label,
  icon,
  onPress,
  testID,
  disabled = false,
  active = false,
}: {
  label: string;
  icon: React.ReactNode;
  onPress(): void;
  testID: string;
  disabled?: boolean;
  active?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      onPress={onPress}
      className={`size-12 items-center justify-center rounded-full active:opacity-80 ${active ? "bg-brand" : "bg-surface/85"} ${disabled ? "opacity-50" : ""}`}
      style={sticker(colors, "sm")}
    >
      {icon}
    </Pressable>
  );
}

/** Whether a screen reader is on: what the engine draws is read from a list then. */
function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled().then(setOn);
    const change = AccessibilityInfo.addEventListener("screenReaderChanged", setOn);
    return () => change.remove();
  }, []);
  return on;
}
