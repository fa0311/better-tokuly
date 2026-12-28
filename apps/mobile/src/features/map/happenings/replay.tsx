import { Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { zonedDate } from "@tokuly/core/format";
import {
  dayQuery,
  firstReplayDay,
  type HappeningDay,
  isEmptyDay,
  markIndex,
  type OwnWay,
  ownWay,
  REPLAY_SPEEDS,
  type Replay,
  type ReplaySpan,
  replayLoaded,
  replayMoved,
  replayNote,
  replayOf,
  replayPlayed,
  replaySpan,
  replayToggled,
  STEP_MS,
} from "@tokuly/core/happenings";
import { shiftDay, toTrack } from "@tokuly/core/history";
import { serverNow } from "@tokuly/core/server/clock";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from "lucide-react-native";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { OfflineLine, useOnline } from "#/components/offline-note";
import { Slider } from "#/components/slider";
import { useAccountTimeZone, useRoute } from "#/features/history/data";
import { useMe } from "#/features/session/store";
import { useLiveliness } from "#/features/settings/preferences";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { usePlayClock } from "#/lib/play-clock";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useFriendsById } from "../data";
import { TravellerPin } from "../friend-pin";
import { replayDay, useReplay } from "../replay-store";
import { LAYERS } from "./geometry";
import { useStanding } from "./standing";
import { useHappenings } from "./store";
import { useWatched } from "./watched";
import { WayLine } from "./way-line";

const happeningClient = () => api().service(feed.HappeningService);

const MINUTE = 60_000;
const STEP_MINUTES = 5;

interface Around {
  /** A sheet is open: what was opened from the replay is read, and the bar gives it its place. */
  reading: boolean;
  /** Whether the bar has a place of its own beside that sheet. */
  beside: boolean;
  /** The day was read for the first time: the map goes where it was. */
  onDay(replay: Replay): void;
  onHeight(height: number): void;
  onClose(): void;
}

/**
 * A day played on the map (`@tokuly/core/happenings`, `replay`), as the web's: what is on it stands
 * on the happenings layer like what goes on now, who was on their way is `Travellers`, and this
 * reads the day and is the bar that plays it.
 */
export function ReplayDay(around: Around) {
  const date = useReplay((state) => state.date);
  const openedAt = useReplay((state) => state.openedAt);
  const zone = useAccountTimeZone();
  const span = date && replaySpan(date, zone, openedAt);
  return date && span && <Played {...{ date, zone, span, now: openedAt, around }} />;
}

function Played({
  date,
  zone,
  span,
  now,
  around,
}: {
  date: string;
  zone: string;
  span: ReplaySpan;
  now: number;
  around: Around;
}) {
  const me = useMe()?.user;
  const friends = useFriendsById();
  const standing = useStanding();
  const calm = useHappenings((state) => state.calm);
  const still = useLiveliness() === 0 || calm;
  const day = useQuery(dayQuery(happeningClient, { date, zone, ...span }));
  const own = useRoute(date);
  const way = ownWay(own);
  const replay =
    day.data &&
    way !== "pending" &&
    replayOf({
      span,
      now,
      listing: day.data.happenings,
      standing,
      friendIds: new Set(Object.keys(friends)),
      own: me && own.data ? { user: me, track: toTrack(own.data.points) } : null,
    });
  // Before the frame is drawn: what was taken back is not in it.
  useLayoutEffect(() => {
    if (replay) useReplay.setState((state) => replayLoaded(state, replay, still));
  }, [replay]);

  const { reading, beside, onDay } = around;
  const shown = useRef<string>(undefined);
  useEffect(() => {
    if (!replay || shown.current === date) return;
    shown.current = date;
    onDay(replay);
  }, [replay, date]);

  const playing = useReplay((state) => state.playing);
  const speed = useReplay((state) => state.speed);
  usePlayClock({
    playing,
    stepMs: still ? STEP_MS / speed : undefined,
    advance: (elapsed) => useReplay.setState((state) => replayPlayed(state, elapsed, still)),
  });
  // What was opened from it is read; and what nobody looks at does not play on.
  const watched = useWatched();
  const pauses = reading || !watched;
  useEffect(() => {
    if (pauses) useReplay.setState({ playing: false });
  }, [pauses]);

  if (reading && !beside) return null;
  return (
    <ReplayBar
      date={date}
      zone={zone}
      span={span}
      day={day.data}
      failed={day.isLoadingError}
      own={way}
      still={still}
      onRetry={() => void day.refetch()}
      onHeight={around.onHeight}
      onClose={around.onClose}
    />
  );
}

/** Who was on their way at the moment the replay is at, with the way they went. */
export function Travellers() {
  const travellers = useReplay((state) => state.moment?.travellers);
  return travellers?.map(({ user, route, lat, lng }) => (
    <Fragment key={user.id}>
      <WayLine id={`replay-${user.id}`} points={route.track} />
      <Marker
        id={`replay-pin-${user.id}`}
        lngLat={[lng, lat]}
        anchor="bottom"
        style={{ zIndex: LAYERS.pin }}
      >
        <TravellerPin user={user} />
      </Marker>
    </Fragment>
  ));
}

/**
 * The one control of a replay, in the place of the friends' row: it is there whole from the start,
 * and says in one line what is to be said of the day.
 */
function ReplayBar({
  date,
  zone,
  span,
  day,
  failed,
  own,
  still,
  onRetry,
  onHeight,
  onClose,
}: {
  date: string;
  zone: string;
  span: ReplaySpan;
  day: HappeningDay | undefined;
  failed: boolean;
  own: OwnWay;
  still: boolean;
  onRetry(): void;
  onHeight(height: number): void;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const online = useOnline();
  // By the clock the day is cut with (`openedAt`): one that has not begun there cannot be played.
  const today = zonedDate(serverNow(useNow(MINUTE)), zone);
  const state = useReplay();
  const { replay, at, playing, speed } = state;
  const note = replayNote({ state, day, failed, own });

  const clock = (ms: number) =>
    new Date(ms).toLocaleTimeString(i18n.language, {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
    });
  // The end of a day is its last minute, not the next day's first.
  const time = clock(replay ? Math.min(at, span.to - 1) : span.from);
  const ready = replay !== null && !isEmptyDay(replay);
  const minutes = Math.ceil((span.to - span.from) / MINUTE / STEP_MINUTES) * STEP_MINUTES;
  const move = (value: number) =>
    useReplay.setState((state) =>
      replayMoved(
        state,
        still && replay
          ? (replay.marks[value] ?? span.to)
          : Math.min(span.to, span.from + value * MINUTE),
      ),
    );
  const Icon = failed ? RotateCcw : playing ? Pause : Play;
  return (
    <View
      testID="replay-bar"
      accessibilityLabel={t("replay.title")}
      onLayout={({ nativeEvent: { layout } }) => onHeight(layout.height)}
      className="rounded-3xl bg-surface/95 px-2 pt-1.5 pb-2"
      style={sticker(colors)}
    >
      {/* The state by itself, for a test and the gallery to wait for. */}
      <View testID={`replay-${note ?? "ready"}`} className="flex-row items-center gap-2 pr-2">
        <Pressable
          testID="replay-play"
          accessibilityRole="button"
          accessibilityLabel={t(failed ? "replay.retry" : playing ? "replay.pause" : "replay.play")}
          accessibilityState={{ disabled: !ready && !failed }}
          disabled={!ready && !failed}
          onPress={failed ? onRetry : () => useReplay.setState(replayToggled)}
          className={`size-11 items-center justify-center rounded-full active:opacity-70 ${playing ? "bg-surface" : "bg-lime"} ${!ready && !failed ? "opacity-50" : ""}`}
          style={sticker(colors, "sm")}
        >
          <Icon size={20} color={playing ? colors.ink : INK_ON_BRIGHT} />
        </Pressable>
        <View className="flex-1">
          <Slider
            bare
            testID="replay-slider"
            label={t("replay.scrub")}
            valueText={time}
            disabled={!ready}
            value={
              !replay ? 0 : still ? markIndex(replay, at) : Math.max(0, (at - span.from) / MINUTE)
            }
            max={still && replay ? Math.max(1, replay.marks.length - 1) : minutes}
            step={still ? 1 : STEP_MINUTES}
            onChange={move}
          />
        </View>
        <Text
          testID="replay-time"
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          className="w-16 text-right text-sm font-black text-ink"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {time}
        </Text>
      </View>
      <View className="flex-row items-center">
        <IconButton
          testID="replay-previous"
          label={t("replay.previous")}
          disabled={date <= firstReplayDay(today)}
          icon={<ChevronLeft size={20} color={colors.ink} />}
          onPress={() => replayDay(shiftDay(date, -1))}
        />
        <Text
          testID="replay-date"
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          className="w-28 text-center text-sm font-black text-ink"
        >
          {new Date(span.from).toLocaleDateString(i18n.language, {
            timeZone: zone,
            month: "short",
            day: "numeric",
            weekday: "short",
          })}
        </Text>
        <IconButton
          testID="replay-next"
          label={t("replay.next")}
          disabled={date >= today}
          icon={<ChevronRight size={20} color={colors.ink} />}
          onPress={() => replayDay(shiftDay(date, 1))}
        />
        <View className="flex-1" />
        <Pressable
          testID="replay-speed"
          accessibilityRole="button"
          accessibilityLabel={t("replay.speed", { speed })}
          onPress={() => {
            const next = (REPLAY_SPEEDS.indexOf(speed) + 1) % REPLAY_SPEEDS.length;
            useReplay.setState({ speed: REPLAY_SPEEDS[next] ?? 1 });
          }}
          className="h-11 w-14 items-center justify-center rounded-full active:bg-surface-2"
        >
          <Text maxFontSizeMultiplier={1.2} className="text-sm font-black text-ink">
            {speed}×
          </Text>
        </Pressable>
        <IconButton
          testID="replay-close"
          label={t("replay.close")}
          icon={<X size={20} color={colors.ink} />}
          onPress={onClose}
        />
      </View>
      <View className="h-5 justify-center px-3">
        {online ? (
          <Text
            testID="replay-note"
            accessibilityLiveRegion="polite"
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
            className={`text-xs font-bold ${failed ? "text-danger" : "text-ink-soft"}`}
          >
            {note && t(`replay.note.${note}`, { time: clock(day?.since ?? span.from) })}
          </Text>
        ) : (
          <OfflineLine />
        )}
      </View>
    </View>
  );
}
