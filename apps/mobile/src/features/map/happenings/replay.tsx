import { Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { zonedDate } from "@tokuly/core/format";
import {
  dayQuery,
  type HappeningDay,
  type OwnWay,
  ownWay,
  type Replay,
  type ReplaySpan,
  replayLoaded,
  replayNote,
  replayOf,
  replaySpan,
} from "@tokuly/core/happenings";
import { shiftDay, toTrack } from "@tokuly/core/history";
import { serverNow } from "@tokuly/core/server/clock";
import { BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react-native";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { OfflineLine, useOnline } from "#/components/offline-note";
import { useAccountTimeZone, useRoute } from "#/features/history/data";
import { openHref } from "#/features/navigation/tabs-under";
import { useMe } from "#/features/session/store";
import { useLiveliness } from "#/features/settings/preferences";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { sticker, useTheme } from "#/lib/theme";
import { useFriendsById } from "../data";
import { clockAt, DayPlayer } from "../day-player";
import { TravellerPin } from "../friend-pin";
import { replayDay, useReplay } from "../replay-store";
import { LAYERS } from "./geometry";
import { useStanding } from "./standing";
import { useHappenings } from "./store";
import { useWatched } from "./watched";
import { WayLine } from "./way-line";

const happeningClient = () => api().service(feed.HappeningService);

const MINUTE = 60_000;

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
      listed={day.data}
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
 * The day's player in the place of the friends' row: it is there whole from the start, leads to
 * the day's page, and says in one line what is to be said of the day.
 */
function ReplayBar({
  date,
  zone,
  span,
  listed,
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
  listed: HappeningDay | undefined;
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
  const note = replayNote({ state, day: listed, failed, own });
  const day = new Date(span.from).toLocaleDateString(i18n.language, {
    timeZone: zone,
    month: "short",
    day: "numeric",
    weekday: "short",
  });
  return (
    <View
      testID="replay-bar"
      accessibilityLabel={t("replay.title")}
      onLayout={({ nativeEvent: { layout } }) => onHeight(layout.height)}
      className="rounded-3xl bg-surface/95 px-2 pt-1.5 pb-2"
      style={sticker(colors)}
    >
      {/* The state by itself, for a test and the gallery to wait for. */}
      <View testID={`replay-${note ?? "ready"}`}>
        <DayPlayer
          state={state}
          onState={(next) => useReplay.setState(next)}
          span={span}
          zone={zone}
          still={still}
          onRetry={failed ? onRetry : undefined}
          start={
            <>
              <IconButton
                testID="replay-previous"
                label={t("replay.previous")}
                icon={<ChevronLeft size={20} color={colors.ink} />}
                onPress={() => replayDay(shiftDay(date, -1))}
              />
              <Pressable
                testID="replay-date"
                accessibilityRole="link"
                accessibilityLabel={t("replay.page", { day })}
                onPress={() => openHref(`/history/${date}`)}
                className="h-11 w-36 shrink flex-row items-center justify-center gap-1.5 rounded-full bg-surface-2 px-2 active:opacity-70"
              >
                <BookOpen size={16} color={colors.ink} />
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  className="shrink text-sm font-black text-ink"
                >
                  {day}
                </Text>
              </Pressable>
              <IconButton
                testID="replay-next"
                label={t("replay.next")}
                disabled={date >= today}
                icon={<ChevronRight size={20} color={colors.ink} />}
                onPress={() => replayDay(shiftDay(date, 1))}
              />
            </>
          }
          end={
            <IconButton
              testID="replay-close"
              label={t("replay.close")}
              icon={<X size={20} color={colors.ink} />}
              onPress={onClose}
            />
          }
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
            {note &&
              t(`replay.note.${note}`, {
                time: clockAt(listed?.since ?? span.from, zone, i18n.language),
              })}
          </Text>
        ) : (
          <OfflineLine />
        )}
      </View>
    </View>
  );
}
