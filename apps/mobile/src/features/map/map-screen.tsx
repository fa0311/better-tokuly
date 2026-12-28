import { Camera, type CameraRef, Map as MapLibre, Marker } from "@maplibre/maplibre-react-native";
import { create, type geo, social, toMillis } from "@tokuly/api";
import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { compactDuration } from "@tokuly/core/format";
import {
  type Area,
  areaOf,
  type FlagSubject,
  type Happening,
  type Replay,
  showsDay,
} from "@tokuly/core/happenings";
import {
  type FoundSubject,
  hereOnMap,
  type MapPoint,
  type PostRef,
  pressedPoint,
  replayDayOf,
  sosUserIds,
} from "@tokuly/core/map";
import type { Middle } from "@tokuly/core/meet";
import { mapPanel } from "@tokuly/core/navigation";
import { mayNamePlace } from "@tokuly/core/places";
import { router, useFocusEffect, useIsFocused, useLocalSearchParams } from "expo-router";
import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Ghost,
  LocateFixed,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react-native";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AccessibilityInfo,
  BackHandler,
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "#/components/icon-button";
import { UserFace, useHandleOf, useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { toast, Urgent } from "#/components/toast";
import { useCreateSubject } from "#/features/create/store";
import { useAccountTimeZone } from "#/features/history/data";
import { NotificationsBell } from "#/features/navigation/notifications-bell";
import { SectionSwitcher } from "#/features/navigation/section-switcher";
import { PlaceBubble } from "#/features/places/parts";
import { nearParam } from "#/features/search/data";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { sideOf, useLayout } from "#/lib/layout";
import { useMapStyle } from "#/lib/map-style";
import { type Colors, sticker, useTheme } from "#/lib/theme";
import { SafetyPanel } from "./alerts";
import { boundsOf, boundsOfPoints, type Crowd, crowdsAt, gatheringCrowds } from "./crowds";
import {
  useActiveSos,
  useFriendName,
  useFriendsById,
  useGatherings,
  useGhostSettings,
} from "./data";
import { DropPanel, useDropHead } from "./drops/panel";
import { FlagCard } from "./flag-card";
import { FriendCard } from "./friend-card";
import { FriendList } from "./friend-list";
import { CrowdPin, FriendPin, GatheringPin, OwnPin } from "./friend-pin";
import { GhostPanel, ghostChipText } from "./ghost";
import {
  Echoes,
  HappeningEcho,
  HappeningFlights,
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
} from "./happenings";
import { GatheringPanel, LinkedPoint } from "./linked";
import { useLocations } from "./locations-store";
import { FriendCarousel, MapTitle } from "./map-hud";
import { MePanel, type MyPanel } from "./me-panel";
import { MeetBar, MeetLayer, MeetPanel } from "./meet";
import { endMeet, pickToMeet, startMeet, useMeet } from "./meet-store";
import { endReplay, isReplaying, openReplay, useReplay, useReplaying } from "./replay-store";
import { SharesPanel } from "./shares";
import { useSharing, useSharingState, useUndeliveredBody } from "./sharing";
import { SharingCard } from "./sharing-card";
import { SosAnswer, SosLine, SosPanel } from "./sos";
import { PLACES_ZOOM, PlacesLayer } from "./spot/places-layer";
import { PlaceSpot, PointBubble, PointSpot } from "./spot/sheets";
import { useMapSubject } from "./subject";
import { TripChips, TripLayer, TripsPanel } from "./trips";
import type { TurfView } from "./turf/layer";
import { TurfLine, TurfPanel } from "./turf/panel";
import { setTurf, useTurf } from "./turf/store";

/** Once it is switched on: h3-js, which comes with it, sets aside 32 MB. */
const TurfLayer = lazy(() =>
  import("./turf/layer").then((module) => ({ default: module.TurfLayer })),
);

/** Tokyo, until this device or a friend says where to look. */
const DEFAULT_CENTER: [number, number] = [139.7006, 35.6595];
const DEFAULT_ZOOM = 11;
/** A pin at the usual text size, until one is measured. */
const PIN_HEIGHT = 71;
/** From the top edge to what floats over the map, and from the toolbar to a sheet. */
const HUD_TOP = 12;
const SHEET_GAP = 8;
/** Around a pin beside a sheet: the red of an SOS reaches out over the face. */
const PIN_GAP = 8;
/** The card on a window wider than a phone: beside the map's middle, not over it, as on the web. */
const SIDE_SHEET = 400;
/** A sheet keeps this much where a small screen has no room for both it and the pin. */
const MIN_SHEET = 240;
/** What a sheet about several places leaves of the map: all of them are in view there. */
const SEVERAL_ROOM = 140;

type Panel =
  /** `sos`: the one that was running when the card was opened. */
  | { kind: "friend"; userId: string; sos?: geo.Sos }
  /** What happens at one pin or place, or on the whole map. */
  | { kind: "happenings"; ids?: string[] }
  /** The plan or event a flag stands for, under the words the flag had. */
  | { kind: "flag"; flag: FlagSubject; title: string; emoji: string }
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
  | { kind: "post"; thing: Happening; post: PostRef }
  /** Something left at a place for friends. */
  | { kind: "drop"; id: string }
  /** The places around the middle of the friends who were picked, as they stood then. */
  | { kind: "meet"; middle: Middle }
  /** Who knows a cell of turf. */
  | { kind: "turf"; spot: TurfSpot }
  /** My own sheet, and what it leads to. */
  | { kind: "me" }
  | { kind: MyPanel }
  | { kind: "sharing" }
  | { kind: "sos" }
  | { kind: "more" };

/** The sheets about now: what they are opened from is the live map, so a replay ends with them. */
const ABOUT_NOW: ReadonlySet<Panel["kind"]> = new Set([
  "friend",
  "list",
  "gathering",
  "me",
  "ghost",
  "trips",
  "safety",
  "shares",
  "sharing",
  "sos",
]);

const NO_PADDING = { top: 0, right: 0, bottom: 0, left: 0 };
/** What the bar of a replay, or of meeting halfway, needs beside a sheet to have a place of its own there, and its widest. */
const MIN_BAR = 340;
const MAX_BAR = 576;
/** Such a bar at the usual text size, until it is measured. */
const BAR_HEIGHT = 130;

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
  "trips",
  "safety",
  "shares",
]);

/** Those with a text field in them make room for the keyboard. */
const TYPED_IN: ReadonlySet<Panel["kind"]> = new Set(["list", "ghost", "shares"]);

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
  const { t: mobile } = useTranslation("mobile");
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const overlayBottom = insets.bottom + 76;
  const camera = useRef<CameraRef>(null);
  const mapLoaded = useRef(false);
  /** On its way somewhere: until then its middle is a place it is leaving. */
  const flying = useRef(false);
  /** The map is where it opens: at what a link is about, once that is found and the map got there. */
  const [opened, setOpened] = useState(false);
  const arrived = () => {
    if (mapLoaded.current && !flying.current && !seeking.current) setOpened(true);
  };
  /** Where the map was sent before it had loaded: it may not have heard, and is sent again then. */
  const sentTo = useRef<[lng: number, lat: number, withSheet: boolean] | null>(null);
  const now = useNow();
  const friends = useFriendsById();
  const locations = useLocations((state) => state.friends);
  const online = useLocations((state) => state.online);
  const own = useLocations((state) => state.own);
  const { data: ghost } = useGhostSettings();
  const { data: sos } = useActiveSos();
  // What is open, and under it what it was opened from: back leads there.
  const [stack, setStack] = useState<readonly Panel[]>([]);
  const panel = stack.at(-1) ?? null;
  const recap = stack.findLast((open) => open.kind === "recap")?.thing;
  const setPanel = (next: Panel) => setStack([next]);
  const pushPanel = (next: Panel) => setStack((open) => [...open, next]);
  /** How far down each sheet of the stack was read: back leads to the same line of it. */
  const read = useRef(new WeakMap<Panel, number>()).current;
  const { data: gatherings = [] } = useGatherings();
  const [friendSearch, setFriendSearch] = useState("");
  const [mapSize, setMapSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [mapView, setMapView] = useState({
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
    bearing: 0,
    /** What is in the middle of the screen: `center` is in the middle of what a sheet leaves free. */
    middle: DEFAULT_CENTER,
    pitch: 0,
    /** The ground on screen, for what is asked of it; none before the map says. */
    area: undefined as Area | undefined,
  });
  const [pinHeight, setPinHeight] = useState(PIN_HEIGHT);
  /** Where the title's part begins, and where in it the SOS line ends. */
  const [titleTop, setTitleTop] = useState(0);
  const [sosLineEnd, setSosLineEnd] = useState(0);
  /** The ground on screen as the map gave it, once it came to rest. */
  const [turfView, setTurfView] = useState<TurfView | null>(null);
  const turfOn = useTurf((state) => state.on);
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
  /** Turf is on the map: not on a calm one, nor under a day's replay or friends being picked. */
  const turf = turfOn && !calm && !replaying && !meeting;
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
      if (!panel && !replaying && !meeting) return;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        if (panel) backPanel();
        else if (replaying) leaveReplay();
        else endMeet();
        return true;
      });
      return () => subscription.remove();
    }, [backPanel, panel, replaying, meeting]),
  );

  // An address can open a panel (`/map?panel=ghost`, as on the web), once.
  const { panel: asked, day } = useLocalSearchParams<{ panel?: string; day?: string }>();
  useEffect(() => {
    const kind = mapPanel(asked);
    if (!kind) return;
    if (kind === "replay") startReplay(replayDayOf({ day }));
    else if (kind === "meet") meet();
    else setStack([{ kind }]);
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
    if (alarm) toast(t("replay.sos"));
  }, [replaying, alarm, aboutNow]);
  // Meeting halfway is about now itself: only an SOS ends it.
  useEffect(() => {
    if (!meeting || !alarm) return;
    endMeet();
    toast(t("meet.sos"));
  }, [meeting, alarm]);
  const together = gatheringCrowds(replaying ? [] : gatherings, pins, inSos);
  const gathered = membersOf(together);
  const crowds = crowdsAt(
    pins.filter(({ userId }) => !gathered.has(userId)),
    zoom,
    new Set(selected ? [selected, ...inSos] : inSos),
  );
  const crowded = new Set([...gathered, ...membersOf(crowds)]);
  const alone = pins.filter((location) => !crowded.has(location.userId));
  const readAloud = useScreenReader();

  // A sheet about something on the map leaves room for its pin under the SOS line, which would
  // cover it. The line has its room whether or not an SOS runs, so one that starts covers nothing.
  const pinRoom = {
    top: insets.top + HUD_TOP + titleTop + sosLineEnd + PIN_GAP + pinHeight,
    bottom: overlayBottom + SHEET_GAP + PIN_GAP,
  };
  // On a wide window the card stands at the left, up to the title: what it is about is beside it.
  const { widthClass, width, fold } = useLayout();
  const side = sideOf(width, fold);
  const aside = widthClass !== "compact";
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
  const pinSheetMax = aside
    ? sheetMax
    : Math.min(sheetMax, Math.max(MIN_SHEET, mapSize.height - pinRoom.top - pinRoom.bottom));
  /** What a card about a pin takes from the map around it. */
  const cardRoom = aside
    ? { top: 0, right: 0, bottom: 0, left: side.left + insets.left + 8 + asideWidth }
    : { top: pinRoom.top, right: 0, bottom: pinRoom.bottom + pinSheetMax, left: 0 };
  // With a sheet about several places (a trip's way, the friends in a group) they share what it leaves,
  // under the SOS line where the screen has the height for it.
  const severalTop = pinRoom.top - pinHeight;
  const severalSheetMax = aside
    ? sheetMax
    : Math.min(
        sheetMax,
        Math.max(MIN_SHEET, mapSize.height - severalTop - pinRoom.bottom - SEVERAL_ROOM),
      );
  const focus = (lng: number, lat: number, withSheet = false) => {
    flying.current = true;
    if (!mapLoaded.current) sentTo.current = [lng, lat, withSheet];
    camera.current?.easeTo({
      center: [lng, lat],
      zoom: 15,
      duration: 600,
      padding: withSheet ? cardRoom : NO_PADDING,
    });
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
        setPanel({ kind: "post", thing: found.thing, post: found.post });
        focus(found.point.lng, found.point.lat, true);
        return;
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
    onAnswered: () => arrived(),
    onPins: (userIds) => showPins(pins.filter(({ userId }) => userIds.includes(userId))),
  });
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
    flying.current = true;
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
  const openFlag = ({ flag, title, emoji, at }: Happening, open: typeof setPanel) => {
    if (!flag) return;
    open({ kind: "flag", flag, title, emoji });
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
    onPost: (thing) => thing.post && open({ kind: "post", thing, post: thing.post }),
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
  const openList = (crowd?: Crowd) => {
    setFriendSearch("");
    setPanel({ kind: "list", memberIds: crowd?.members.map((member) => member.userId) });
  };
  // A stack opens by zooming until its faces part; friends in the very same place are listed instead.
  const openCrowd = (crowd: Crowd) => {
    if (crowd.partsAt === Number.POSITIVE_INFINITY) {
      if (meeting) pick(crowd.members.map(({ userId }) => userId));
      else openList(crowd);
    } else {
      camera.current?.fitBounds(boundsOf(crowd.members), {
        padding: { top: 160, right: 80, bottom: 320, left: 80 },
        duration: 600,
      });
    }
  };

  const showEveryone = () => {
    const points: MapPoint[] = pins.flatMap(({ position }) => (position ? [position] : []));
    if (own) points.push(own);
    showAll(points);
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
    // Leave room for the pins and their bubbles, the title, the round buttons and the bottom toolbar.
    const side = Math.min(48, mapSize.width / 6);
    const right = Math.min(insets.right + 96, mapSize.width / 4);
    const vertical = Math.min(insets.top + 250, mapSize.height / 3);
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
  const dropHead = useDropHead(panel?.kind === "drop" ? panel.id : undefined);
  const panelTitle = {
    drop: dropHead.title,
    gathering: gathering
      ? t("gathering.count", { count: gathering.members.length })
      : t("gathering.over"),
    place: panel?.kind === "place" ? panel.place.name : "",
    point: (panel?.kind === "point" && panel.name) || t("spot.title"),
    post: panel?.kind === "post" ? t(`happenings.kinds.${panel.thing.kind}`) : "",
    flag: panel?.kind === "flag" ? panel.title : "",
    recap: panel?.kind === "recap" ? t("recap.title", { name: nameOf(panel.thing) }) : "",
    friend: panelFriend?.user ? friendName(panelFriend) : t("friend.gone"),
    sos: t("sos.title"),
    list: t("list.title"),
    happenings: t(replaying ? "replay.things" : "happenings.title"),
    reel:
      panel?.kind === "reel" && friends[panel.userId]?.user
        ? friendName(friends[panel.userId])
        : t("stories.title"),
    me: nameOf({ user: me }) || t("you"),
    ghost: t("ghost.title"),
    trips: t("trips.title"),
    safety: t("safety.title"),
    shares: t("shares.title"),
    sharing: mobile("map.sharingTitle"),
    meet: t("meet.places"),
    turf: t("turf.knows"),
    more: t("controls.more"),
  };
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
    me: t("me.subtitle"),
    ghost: t("ghost.subtitle"),
    trips: t("trips.subtitle"),
    safety: t("safety.subtitle"),
    shares: t("shares.subtitle"),
  };
  const ownPin = !replaying && own && me && (
    <Marker
      key="own"
      id="own"
      lngLat={[own.lng, own.lat]}
      anchor="bottom"
      style={{ zIndex: sos?.mine ? LAYERS.pin : LAYERS.own }}
    >
      <OwnPin
        user={me}
        sos={Boolean(sos?.mine)}
        hidden={ghostChip !== null}
        onPress={() => setPanel({ kind: "me" })}
      />
    </Marker>
  );

  return (
    <View
      className="flex-1 bg-bg"
      testID="map-screen"
      onLayout={({ nativeEvent: { layout } }) =>
        setMapSize({ width: layout.width, height: layout.height })
      }
    >
      <MapLibre
        style={{ flex: 1 }}
        mapStyle={mapStyle}
        attribution
        // The credit stands above such a bar, which is there as long as the replay or the picking.
        attributionPosition={{
          bottom: overlayBottom + (replaying || meeting ? barHeight + SHEET_GAP : 0),
          left: 8,
        }}
        logo={false}
        compass={false}
        onPress={({ nativeEvent: { lngLat } }) => {
          // A tap beside another sheet only closes that one.
          const spot =
            turf && (!panel || panel.kind === "turf")
              ? useTurf.getState().find?.({ lng: lngLat[0], lat: lngLat[1] })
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
        onRegionIsChanging={(event) => setZoom(Math.round(event.nativeEvent.zoom * 4) / 4)}
        onDidFailLoadingMap={() => {
          mapLoaded.current = true;
          arrived();
        }}
        onRegionDidChange={({ nativeEvent: view }) => {
          if (mapLoaded.current) flying.current = false;
          arrived();
          setZoom(Math.round(view.zoom * 4) / 4);
          setTurfView({ bounds: view.bounds as TurfView["bounds"], zoom: view.zoom });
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
        <Camera ref={camera} initialViewState={{ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM }} />
        {turf && turfView && (
          <Suspense>
            <TurfLayer view={turfView} />
          </Suspense>
        )}
        {zoom >= PLACES_ZOOM && (
          <PlacesLayer
            opened={panel?.kind === "place" ? panel.place.id : undefined}
            onOpen={(place) => setPanel({ kind: "place", place })}
          />
        )}
        <HappeningsLayer
          pins={alone}
          crowds={[...crowds, ...together]}
          own={own}
          view={{ center: mapView.middle, zoom, bearing: mapView.bearing }}
          size={mapSize}
          covered={insets.top + HUD_TOP + titleTop}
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
            style={{ zIndex: LAYERS.pin }}
          >
            <CrowdPin
              members={crowd.members.map((member) => friends[member.userId]?.user)}
              label={t("cluster.label", { count: crowd.members.length })}
              picked={allPicked(crowd.members.map(({ userId }) => userId))}
              onPress={() => openCrowd(crowd)}
            />
          </Marker>
        ))}
        {together.map(({ key, gathering, members, lng, lat }) => (
          <Marker key={key} id={key} lngLat={[lng, lat]} style={{ zIndex: LAYERS.pin }}>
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
        {/* Whoever needs help is drawn over everybody else. */}
        {[
          ...alone.filter(({ userId }) => !inSos.has(userId)),
          ...alone.filter(({ userId }) => inSos.has(userId)),
        ].map((location) => (
          <Marker
            key={location.userId}
            id={`friend-${location.userId}`}
            lngLat={[location.position?.lng ?? 0, location.position?.lat ?? 0]}
            anchor="bottom"
            style={{ zIndex: LAYERS.pin }}
          >
            <FriendPin
              friend={friends[location.userId]}
              location={location}
              online={Boolean(online[location.userId])}
              now={now}
              sos={inSos.has(location.userId)}
              picked={meeting ? allPicked([location.userId]) : undefined}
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
        <PlayingPin />
        <HappeningEcho {...opens} />
        <HappeningPops width={mapSize.width} {...opens} />
      </MapLibre>
      <HappeningsSync area={mapView.area} />
      <Echoes busy={panel !== null} />
      {!replaying && (
        <HappeningFlights
          view={{ center: mapView.middle, zoom, bearing: mapView.bearing }}
          size={mapSize}
          pinHeight={pinHeight}
        />
      )}

      <View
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
        <SectionSwitcher parent="map" path="/map" className="-mt-2" />
        <View
          pointerEvents="box-none"
          className="ml-4 gap-2"
          onLayout={({ nativeEvent: { layout } }) => setTitleTop(layout.y)}
        >
          <MapTitle center={opened ? mapView.center : null} zoom={mapView.zoom} />
          <SosLine
            now={now}
            onFriend={(theirs) => theirs.user && openFriend(theirs.user.id, theirs)}
            onLayout={({ nativeEvent: { layout } }) => setSosLineEnd(layout.y + layout.height)}
          />
          {/* With a card about a pin open, what is under the SOS line gives the pin its place; with
              any card beside the map, the card its own. */}
          {!(panel && (aside || WITH_PIN.has(panel.kind))) && (
            <View pointerEvents="box-none" className="max-w-[420px] gap-2">
              {ghostChip && (
                <StatusPill
                  testID="ghost-status"
                  tone="ink"
                  icon={<Ghost size={16} color={theme.colors.surface} />}
                  label={ghostChip}
                  onPress={() => setPanel({ kind: "ghost" })}
                />
              )}
              <SharingStatus onPress={() => setPanel({ kind: "sharing" })} />
              {readAloud && (
                <StatusPill
                  testID="happenings-list"
                  tone="surface"
                  icon={<Sparkles size={14} color={theme.colors.ink} />}
                  label={t("happenings.title")}
                  onPress={() => setPanel({ kind: "happenings" })}
                />
              )}
              <SharingStatus undelivered onPress={() => setPanel({ kind: "sharing" })} />
            </View>
          )}
        </View>
      </View>

      <View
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
          onPress={() => openList()}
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
          onPress={() => setPanel({ kind: "ghost" })}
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
        <MapAction
          testID="map-calm"
          label={t("happenings.calm")}
          icon={<Sparkles size={20} color={calm ? theme.colors["on-brand"] : theme.colors.ink} />}
          active={calm}
          onPress={() => setCalm(!calm)}
        />
      </View>

      <View
        pointerEvents="box-none"
        className="absolute"
        style={{
          bottom: overlayBottom,
          left: (aside ? (barBeside ? cardRoom.left : side.left + insets.left) : insets.left) + 8,
          right: insets.right + 8,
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
        {meeting && (!panel || barBeside) && <MeetBar onHeight={setBarHeight} onFind={openMeet} />}
      </View>
      {!panel && !replaying && !meeting && (
        <View
          pointerEvents="box-none"
          className="absolute inset-x-0"
          style={{ bottom: overlayBottom }}
        >
          {/* On top, over room for the chips: neither the line nor a trip that starts moves what is there. */}
          {turf && <TurfLine />}
          <View pointerEvents="box-none" className={turf ? "min-h-[52px] justify-end" : ""}>
            <TripChips now={now} onPress={() => setPanel({ kind: "trips" })} />
          </View>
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

      {panel && (
        <KeyboardAvoidingView
          enabled={TYPED_IN.has(panel.kind)}
          pointerEvents="box-none"
          className="absolute inset-x-0 top-0 justify-end"
          style={{ bottom: overlayBottom }}
        >
          <View
            pointerEvents="box-none"
            className="shrink"
            style={{
              paddingBottom: SHEET_GAP,
              marginLeft: (aside ? side.left : 0) + insets.left + 8,
              ...(aside ? { width: asideWidth } : { marginRight: insets.right + 8 }),
            }}
          >
            <Sheet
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
                ) : panel.kind === "me" ? (
                  <UserFace link={false} user={me} size="md" outlined />
                ) : panel.kind === "meet" ? (
                  <Text allowFontScaling={false} className="text-3xl">
                    🎯
                  </Text>
                ) : panel.kind === "drop" ? (
                  <UserFace link={false} user={dropHead.author} size="md" outlined />
                ) : panel.kind === "recap" ? (
                  <UserFace link={false} user={panel.thing.user} size="md" outlined />
                ) : panel.kind === "flag" ? (
                  <Text allowFontScaling={false} className="text-3xl">
                    {panel.emoji}
                  </Text>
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
              tall={TALL.has(panel.kind)}
              startsAt={read.get(panel)}
              onScroll={(y) => read.set(panel, y)}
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
                  onMove={(lng, lat) => focus(lng, lat, true)}
                  // Played from a friend's card, it leads back there.
                  onDone={stack.length > 1 ? backPanel : closePanel}
                />
              ) : panel.kind === "friend" ? (
                <>
                  {panel.sos && panelFriend && (
                    <SosAnswer sos={panel.sos} friend={panelFriend} now={now} />
                  )}
                  <FriendCard
                    friend={panelFriend}
                    location={locations[panel.userId]}
                    now={now}
                    onReel={() => pushPanel({ kind: "reel", userId: panel.userId })}
                    onGhost={() => pushPanel({ kind: "ghost" })}
                  />
                </>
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
                  onSharing={() => pushPanel({ kind: "sharing" })}
                  onGone={closePanel}
                />
              ) : panel.kind === "ghost" ? (
                <GhostPanel now={now} />
              ) : panel.kind === "me" ? (
                <MePanel
                  now={now}
                  onOpen={(kind) => pushPanel({ kind })}
                  onReel={(userId) => pushPanel({ kind: "reel", userId })}
                />
              ) : panel.kind === "trips" ? (
                <TripsPanel
                  now={now}
                  onShow={(points) => {
                    closePanel();
                    showAll(points);
                  }}
                />
              ) : panel.kind === "safety" ? (
                <SafetyPanel />
              ) : panel.kind === "shares" ? (
                <SharesPanel now={now} />
              ) : panel.kind === "sharing" ? (
                <SharingCard />
              ) : panel.kind === "sos" ? (
                <SosPanel />
              ) : (
                <View className="gap-1">
                  <MoreRow testID="map-sos" danger onPress={() => setPanel({ kind: "sos" })}>
                    {t("sos.title")}
                  </MoreRow>
                  <MoreRow testID="map-me" onPress={() => setPanel({ kind: "me" })}>
                    {t("me.menu")}
                  </MoreRow>
                  <MoreRow testID="map-replay" onPress={() => startReplay()}>
                    {t("replay.open")}
                  </MoreRow>
                  <MoreRow testID="map-meet" onPress={() => meet()}>
                    {t("meet.open")}
                  </MoreRow>
                  <MoreRow
                    testID="map-turf"
                    refused={calm ? t("turf.calm") : undefined}
                    onPress={() => {
                      if (calm) return toast(t("turf.calm"));
                      closePanel();
                      setTurf(!turfOn);
                    }}
                  >
                    {t(turfOn && !calm ? "turf.hide" : "turf.show")}
                  </MoreRow>
                  <MoreRow testID="map-trips" onPress={() => setPanel({ kind: "trips" })}>
                    {t("trips.title")}
                  </MoreRow>
                  <MoreRow testID="map-safety" onPress={() => setPanel({ kind: "safety" })}>
                    {t("safety.title")}
                  </MoreRow>
                  <MoreRow testID="map-shares" onPress={() => setPanel({ kind: "shares" })}>
                    {t("shares.title")}
                  </MoreRow>
                  <MoreRow testID="map-sharing" onPress={() => setPanel({ kind: "sharing" })}>
                    {mobile("map.sharingTitle")}
                  </MoreRow>
                  <MoreRow testID="map-moments" onPress={() => router.push("/moments/friends")}>
                    {t("moments.feed")}
                  </MoreRow>
                </View>
              )}
            </Sheet>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

/** One entry of もっと. */
function MoreRow({
  children,
  onPress,
  danger = false,
  refused,
  testID,
}: {
  children: string;
  onPress(): void;
  danger?: boolean;
  /** Why it is refused right now: it is dimmed and can still be pressed, to be told. */
  refused?: string;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      className={`min-h-12 flex-row items-center justify-between rounded-control px-3 active:bg-surface-2 ${refused ? "opacity-55" : ""}`}
      accessibilityRole="button"
      accessibilityHint={refused}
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

/** Keep the sheet controls reachable while its content scrolls. */
function Sheet({
  title,
  subtitle,
  leading,
  maxHeight,
  tall = false,
  startsAt = 0,
  onScroll,
  onBack,
  onClose,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  maxHeight: number;
  /**
   * As tall as it may be, whatever is in it: for one whose content arrives late, so that nothing
   * above it moves when it does.
   */
  tall?: boolean;
  /** How far down it opens. */
  startsAt?: number;
  onScroll(y: number): void;
  onBack?(): void;
  onClose(): void;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const { t } = useTranslation("common");
  // Only where it opens: given again, it would scroll there again.
  const [from] = useState(() => ({ x: 0, y: startsAt }));
  return (
    <View
      className="shrink rounded-[32px] bg-surface/95"
      style={[sticker(colors), tall ? { height: maxHeight } : { maxHeight }]}
      testID="map-sheet"
    >
      <View className="min-h-14 flex-row items-center gap-1 px-3 pt-2">
        {onBack && (
          <IconButton
            testID="map-sheet-back"
            label={t("actions.back")}
            icon={<ChevronLeft size={20} color={colors.ink} />}
            onPress={onBack}
          />
        )}
        {leading}
        <View className="min-w-0 flex-1 px-2">
          <Text accessibilityRole="header" className="text-lg font-black text-ink">
            {title}
          </Text>
          {subtitle && <Text className="text-xs font-bold text-ink-soft">{subtitle}</Text>}
        </View>
        <IconButton
          testID="map-sheet-close"
          label={t("actions.close")}
          icon={<X size={20} color={colors.ink} />}
          onPress={onClose}
        />
      </View>
      <ScrollView
        className="shrink"
        contentContainerClassName="px-4 pb-4 pt-1"
        contentOffset={from}
        onScroll={({ nativeEvent: { contentOffset } }) => onScroll(contentOffset.y)}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {children}
      </ScrollView>
    </View>
  );
}

const PILL_TONES = {
  /** Something is on that changes what friends see (ghost mode). */
  ink: { box: "bg-ink", text: "text-surface", chevron: (c: Colors) => c.surface },
  /** A plain state. */
  surface: { box: "bg-surface", text: "text-ink", chevron: (c: Colors) => c["ink-soft"] },
} as const;

/**
 * A state shown on the map without opening anything (sharing, ghost mode, the
 * list of what happens); a tap opens the card that changes it, as the chevron says.
 */
function StatusPill({
  label,
  icon,
  tone,
  onPress,
  testID,
}: {
  label: string;
  icon: React.ReactNode;
  tone: keyof typeof PILL_TONES;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  const { box, text, chevron } = PILL_TONES[tone];
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      className={`min-h-11 max-w-full flex-row items-center gap-1.5 self-start rounded-full py-2 pr-2 pl-3 active:opacity-70 ${box}`}
      style={sticker(colors, "sm")}
    >
      {icon}
      <Text className={`shrink text-sm font-bold ${text}`}>{label}</Text>
      <ChevronRight size={14} color={chevron(colors)} />
    </Pressable>
  );
}

/**
 * The Web map's sharing notice, with native consent and permissions behind its action. That
 * positions do not get through (`undelivered`) comes and goes with the connection: it has its own
 * place below everything else, so that nothing on the map's top moves for it.
 */
function SharingStatus({
  undelivered: below = false,
  onPress,
}: {
  undelivered?: boolean;
  onPress(): void;
}) {
  const { t } = useTranslation("map");
  const { t: mobile } = useTranslation("mobile");
  const { colors } = useTheme();
  const state = useSharingState();
  const stopOwed = useSharing((s) => s.stopOwed);
  const undelivered = useUndeliveredBody();
  const focused = useIsFocused();
  if (state === "loading" || (!stopOwed && (state === "sharing" || state === "starting")))
    return null;
  const key = stopOwed ? "stopFailed" : state;
  if ((key === "undelivered") !== below) return null;
  const notice = {
    stopFailed: {
      icon: "⚠️",
      title: t("sharing.stopFailed.title"),
      body: t("sharing.stopFailed.body"),
      action: t("sharing.tellAgain"),
    },
    needsConsent: {
      icon: "📍",
      title: t("sharing.needsPermission.title"),
      body: t("sharing.needsPermission.body"),
      action: t("sharing.turnOn"),
    },
    stopped: {
      icon: "⏸️",
      title: mobile("sharing.stopped.title"),
      body: mobile("sharing.stopped.body"),
      action: t("sharing.resume"),
    },
    blocked: {
      icon: "🚫",
      title: mobile("sharing.blocked.title"),
      body: mobile("sharing.blocked.body"),
      action: mobile("map.sharingTitle"),
    },
    servicesOff: {
      icon: "🚫",
      title: mobile("sharing.servicesOff.title"),
      body: mobile("sharing.servicesOff.body"),
      action: null,
    },
    undelivered: {
      icon: "📡",
      title: t("sharing.undelivered.title"),
      body: undelivered,
      action: null,
    },
    sharing: null,
    starting: null,
  }[key];
  if (!notice) return null;
  return (
    // Friends still see where this device was: the way to end that is under no toast.
    <Urgent on={stopOwed && focused}>
      <Pressable
        testID={`sharing-status-${key}`}
        accessibilityRole={notice.action ? "button" : undefined}
        onPress={notice.action ? onPress : undefined}
        className={`flex-row flex-wrap items-center gap-x-2 gap-y-1.5 rounded-control px-3 py-2 ${stopOwed ? "bg-danger" : "bg-surface/90"}`}
        style={sticker(colors, "sm")}
      >
        <Text className="text-lg">{notice.icon}</Text>
        <View className="min-w-[130px] flex-1">
          <Text className={`text-sm font-black ${stopOwed ? "text-white" : "text-ink"}`}>
            {notice.title}
          </Text>
          <Text className={`text-xs font-bold ${stopOwed ? "text-white" : "text-ink-soft"}`}>
            {notice.body}
          </Text>
        </View>
        {notice.action && (
          <View
            className="ml-auto min-h-9 justify-center rounded-full bg-lime px-3"
            style={sticker(colors, "sm")}
          >
            <Text className="text-xs font-black text-[#17122b]">{notice.action}</Text>
          </View>
        )}
      </Pressable>
    </Urgent>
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
