import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { feed, geo } from "@tokuly/api";
import {
  dayQuery,
  type HappeningDay,
  type OwnWay,
  ownWay,
  type ReplaySpan,
  replayLoaded,
  replayNote,
  replayOf,
  replaySpan,
  showsDay,
  type Traveller,
} from "@tokuly/core/happenings";
import { historyQueries, shiftDay, toTrack } from "@tokuly/core/history";
import { BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { OfflineInstead } from "#/components/ui/offline-line";
import { accountToday, useAccountTimeZone } from "#/lib/account-time";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useBackToClose } from "#/lib/overlay-history";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useNow } from "../clock";
import { useFriendsById } from "../data";
import { clockAt, DayPlayer, PlayerButton } from "../day-player";
import { useMotion } from "../effects";
import { fitMapToPoints, MapPin, RouteLine, useMap } from "../map-view";
import { leaveReplay, replayDay, useReplay } from "../replay-store";
import { useCoveredInset, useIsWide } from "../sheet";
import { useMapUi } from "../ui-store";
import { useStanding } from "./standing";

const happeningClient = () => api().service(feed.HappeningService);
const historyClient = () => api().service(geo.HistoryService);

const MINUTE = 60_000;

/**
 * A day played on the map (`@tokuly/core/happenings`, `replay`): what is on it stands on the
 * happenings layer like what goes on now; this adds who was on their way, and the bar that plays it.
 */
export function ReplayLayer() {
  const date = useReplay((state) => state.date);
  return date && <ReplayDay date={date} />;
}

function ReplayDay({ date }: { date: string }) {
  const zone = useAccountTimeZone();
  const openedAt = useReplay((state) => state.openedAt);
  const span = replaySpan(date, zone, openedAt);
  return span && <Played date={date} zone={zone} span={span} now={openedAt} />;
}

function Played({
  date,
  zone,
  span,
  now,
}: {
  date: string;
  zone: string;
  span: ReplaySpan;
  now: number;
}) {
  const me = useMe()?.user;
  const friends = useFriendsById();
  const standing = useStanding();
  const still = useMotion() === 0;
  const day = useQuery(dayQuery(happeningClient, { date, zone, ...span }));
  const own = useQuery(historyQueries.route(historyClient, date, zone));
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

  return (
    <>
      <PauseToRead />
      <ShowDay date={date} />
      <Travellers />
      <ReplayBar
        date={date}
        zone={zone}
        span={span}
        listed={day.data}
        failed={day.isLoadingError}
        own={way}
        still={still}
        onRetry={() => void day.refetch()}
      />
    </>
  );
}

/** What was opened from it is read; and a map that is left does not play on. */
function PauseToRead() {
  const reading = useMapUi((state) => state.stack.length > 0);
  useEffect(() => {
    if (reading) pause();
  }, [reading]);
  useEffect(() => pause, []);
  return null;
}
const pause = () => useReplay.setState({ playing: false });

/** The map goes where the day was, once it was read, unless it shows it already. */
function ShowDay({ date }: { date: string }) {
  const map = useMap();
  const replay = useReplay((state) => state.replay);
  const shown = useRef<string>(undefined);
  useEffect(() => {
    if (!replay || shown.current === date) return;
    shown.current = date;
    // In what the panels and the bar leave of the map.
    const { clientWidth, clientHeight } = map.getContainer();
    const { top = 0, right = 0, bottom = 0, left = 0 } = map.getPadding();
    const stays = showsDay(replay, map.getZoom(), (point) => {
      const { x, y } = map.project(point);
      return x > left && x < clientWidth - right && y > top && y < clientHeight - bottom;
    });
    if (!stays) fitMapToPoints(map, [...replay.points], { maxZoom: 15 });
  }, [map, replay, date]);
  return null;
}

/** Who was on their way at that moment, with the way they went. */
function Travellers() {
  const travellers = useReplay((state) => state.moment?.travellers);
  return travellers?.map((traveller) => (
    <TravellerPin key={traveller.user.id} traveller={traveller} />
  ));
}

function TravellerPin({ traveller: { user, route, lat, lng } }: { traveller: Traveller }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const name = nameOf({ user });
  return (
    <>
      <RouteLine id={`replay-${user.id}`} points={[...route.track]} />
      <MapPin
        lng={lng}
        lat={lat}
        zIndex={10}
        glide="none"
        people={{ id: user.id, memberIds: [user.id] }}
      >
        <div
          role="img"
          aria-label={t("replay.onTheWay", { name })}
          data-testid="replay-traveller"
          data-user-id={user.id}
          className="pointer-events-none flex flex-col items-center"
        >
          <span data-pin-face className="sticker block rounded-[1.25rem] bg-surface p-[3px]">
            <Avatar user={user} size="lg" className="block [&>span]:rounded-[1rem]" />
          </span>
          <span className="h-2.5 w-[3px] bg-ink" aria-hidden />
          <span className="max-w-28 truncate rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-black text-surface">
            {name}
          </span>
        </div>
      </MapPin>
    </>
  );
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
}: {
  date: string;
  zone: string;
  span: ReplaySpan;
  listed: HappeningDay | undefined;
  failed: boolean;
  own: OwnWay;
  still: boolean;
  onRetry(): void;
}) {
  const { t, i18n } = useTranslation("map");
  const map = useMap();
  const wide = useIsWide();
  // By the clock the day is cut with (`openedAt`): one that has not begun there cannot be played.
  const today = accountToday(useNow(MINUTE));
  const state = useReplay();
  const note = replayNote({ state, day: listed, failed, own });
  const covered = !useMapUi((state) => state.stack.length === 0) && !wide;
  const ref = useCoveredInset<HTMLElement>("bottom", !covered);
  const close = () => leaveReplay(map);
  useBackToClose(true, close);
  const day = new Date(span.from).toLocaleDateString(i18n.language, {
    timeZone: zone,
    month: "short",
    day: "numeric",
    weekday: "short",
  });

  return (
    <section
      ref={ref}
      aria-label={t("replay.title")}
      data-testid="replay-bar"
      data-state={note ?? "ready"}
      aria-busy={note === "loading" || undefined}
      // A sheet over it on a phone lies where it is.
      inert={covered}
      className={cn(
        "glass sticker absolute inset-x-3 bottom-[5.5rem] z-20 mx-auto max-w-xl rounded-3xl px-2 pt-1.5 pb-2 md:right-24 md:bottom-12 md:left-[26.5rem]",
        covered && "invisible",
      )}
    >
      <DayPlayer
        state={state}
        onState={(next) => useReplay.setState(next)}
        span={span}
        zone={zone}
        still={still}
        onRetry={failed ? onRetry : undefined}
        start={
          <>
            <PlayerButton
              label={t("replay.previous")}
              testId="replay-previous"
              onClick={() => replayDay(shiftDay(date, -1))}
            >
              <ChevronLeft className="size-5" />
            </PlayerButton>
            <Link
              to="/history/$date"
              params={{ date }}
              data-testid="replay-date"
              aria-label={t("replay.page", { day })}
              title={t("replay.page", { day })}
              className="pressable flex h-10 w-36 min-w-0 items-center justify-center gap-1.5 rounded-full bg-surface-2 px-2 text-sm font-black"
            >
              <BookOpen className="size-4 shrink-0 max-[359px]:hidden" aria-hidden />
              <span className="truncate">{day}</span>
            </Link>
            <PlayerButton
              label={t("replay.next")}
              testId="replay-next"
              disabled={date >= today}
              onClick={() => replayDay(shiftDay(date, 1))}
            >
              <ChevronRight className="size-5" />
            </PlayerButton>
          </>
        }
        end={
          <PlayerButton label={t("replay.close")} testId="replay-close" onClick={close}>
            <X className="size-5" />
          </PlayerButton>
        }
      />
      <OfflineInstead className="px-3 text-xs">
        <p
          role="status"
          data-testid="replay-note"
          className={cn(
            "h-5 truncate px-3 text-xs leading-5 font-bold",
            failed ? "text-danger" : "text-ink-soft",
          )}
        >
          {note &&
            t(`replay.note.${note}`, {
              time: clockAt(listed?.since ?? span.from, zone, i18n.language),
            })}
        </p>
      </OfflineInstead>
    </section>
  );
}
