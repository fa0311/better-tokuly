import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type common, geo, identity, toMillis } from "@tokuly/api";
import type { Slot } from "@tokuly/core/actions";
import { deviceTimeZone } from "@tokuly/core/format";
import {
  bumpsQuery,
  directionsQuery,
  distanceTo,
  friendChips,
  friendFacts,
  GHOST_MODES,
  GHOST_SAID,
  ghostModeKey,
  ghostRuleFor,
  isBlurred,
  pinState,
  placeText,
  placeWords,
  seeEachOther,
  TRAVEL_MODES,
  travelTime,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { tryAgain, unreadBecause } from "@tokuly/core/query";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { UserLink, useHandleOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { useRailEdges } from "#/components/ui/scroller";
import { Spinner, TryingOver } from "#/components/ui/spinner";
import { SteadyText } from "#/components/ui/steady-text";
import { ActionIcon, ActionTiles, linkTo, useReason } from "#/features/engagement";
import { useFriendActions } from "#/features/friends/actions/use-friend-actions";
import { useFormatDistance } from "#/features/settings/preferences";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { explain, say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import {
  interactionClient,
  locationClient,
  mapKeys,
  tripClient,
  useFriendName,
  useFriendPositions,
  useFriends,
  useFriendsById,
  useGhostSettings,
  useServerNow,
} from "./data";
import { useFriendMarks } from "./marks-store";
import { buzz, knock, tryBump } from "./nudges";
import { BatteryBadge } from "./pins";
import { ReactionBar } from "./reaction-bar";
import { Fact, MapSheet, SheetSection } from "./sheet";
import { TRAVEL_ICONS } from "./trips";
import { useMapUi } from "./ui-store";

/** Where someone is, in words (`placeWords`); empty while it is not known. */
export function usePlaceText(): (location: geo.FriendLocation | undefined) => string {
  const { t, i18n } = useTranslation("map");
  return (location) => (location ? placeText(placeWords(location), t, i18n.language) : "");
}

/**
 * What they are up to and how they are, in one line that scrolls sideways (`friendChips`). It has its room
 * whatever is in it, so a mark that comes or goes moves nothing of the card.
 */
function FriendFacts({ userId, location }: { userId: string; location?: geo.FriendLocation }) {
  const { i18n } = useTranslation("map");
  const now = useServerNow(10_000);
  const marks = useFriendMarks()[userId];
  const facts = location ? friendFacts(i18n, location, now, deviceTimeZone()) : [];
  const [before, setBefore] = useState<readonly string[]>([]);
  const chips = friendChips(marks ?? [], facts, before);
  const ids = chips.map(({ id }) => id);
  if (ids.join() !== before.join()) setBefore(ids);
  const rail = useRef<HTMLUListElement>(null);
  useRailEdges(rail, ids.join());
  return (
    <ul
      ref={rail}
      className="rail-fade scrollbar-none -mx-4 mt-2 flex h-6 gap-1.5 overflow-x-auto overscroll-x-contain px-4"
      data-testid="friend-facts"
    >
      {chips.map(({ id, text, tone, path }) => (
        <Fact key={id} tone={tone}>
          {id === "battery" && location?.batteryPercent !== undefined && (
            <BatteryBadge
              percent={location.batteryPercent}
              charging={location.charging}
              className="h-5 !shadow-none"
            />
          )}
          {path ? (
            <Link {...linkTo(path)} className="underline decoration-2 underline-offset-2">
              {text}
            </Link>
          ) : (
            text
          )}
        </Fact>
      ))}
    </ul>
  );
}

/** The panel for a friend: who, where, how they are doing, and everything you can do with them. */
export function FriendSheet({ userId }: { userId: string }) {
  const friendName = useFriendName();
  const handleOf = useHandleOf();
  const formatDistance = useFormatDistance();
  const { t, i18n } = useTranslation("map");
  const friend = useFriendsById()[userId];
  const friends = useFriends();
  const location = useLocations((state) => state.friends[userId]);
  // Opened before the map has read where friends are (a link): where they are, or that it is not known,
  // comes with the answer.
  const positions = useFriendPositions(!location);
  const online = useLocations((state) => state.online[userId]);
  const own = useLocations((state) => state.own);
  // Unread is quiet: only a distance hangs on it, and what they see of me says it below.
  const { data: ghost } = useGhostSettings();
  const now = useServerNow(10_000);
  const whereabouts = usePlaceText();
  const { stack, back, close, push } = useMapUi();
  const [mode, setMode] = useState(geo.TravelMode.WALK);
  const user = friend?.user;

  // Opening someone's pin is a "map view": they see that somebody looked.
  useEffect(() => {
    void interactionClient()
      .recordMapView({ userId })
      .catch(() => undefined);
  }, [userId]);

  const myRule = ghostRuleFor(ghost, userId, now);
  const mutual = seeEachOther(location, myRule, now);
  const distance = mutual ? distanceTo(own, location) : null;
  const directions = useQuery({
    ...directionsQuery(tripClient, userId, mode),
    enabled: mutual && Boolean(own),
  });

  if (!user && notRead(friends)) {
    return (
      <MapSheet
        title={friends.isPending ? <Skeleton className="h-6 w-32" /> : t("list.title")}
        onClose={close}
      >
        <NotRead compact query={friends} namespace="map" loading={<Skeleton className="h-40" />} />
      </MapSheet>
    );
  }
  if (!user) {
    return (
      <MapSheet title={t("friend.gone")} onClose={close}>
        <p className="py-6 text-center text-sm text-ink-soft">{t("friend.goneBody")}</p>
      </MapSheet>
    );
  }

  const name = friendName(friend, user);
  const state = location ? pinState(location, now) : null;
  const blurred = Boolean(location && isBlurred(location));
  const place = whereabouts(location);
  const status = location?.status ?? friend.status;

  return (
    <MapSheet
      testId="friend-sheet"
      title={name}
      subtitle={handleOf({ user })}
      leading={
        <UserLink
          user={user}
          aria-label={`${name} · ${t("actions.profile")}`}
          className="pressable shrink-0 rounded-2xl"
        >
          <Avatar user={user} size="md" outlined online={online} />
        </UserLink>
      }
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      {(status?.emoji || status?.text) && (
        <p className="truncate text-sm">
          {status.emoji} {status.text}
        </p>
      )}

      <FriendFacts key={userId} userId={userId} location={location} />

      {/* Where they are. */}
      {!location && notRead(positions) ? (
        <NotRead
          compact
          query={positions}
          namespace="map"
          loading={
            <Held>
              <Skeleton className="mt-2 h-24" />
            </Held>
          }
        />
      ) : (
        <div className="mt-2 rounded-2xl bg-surface-2 px-4 py-3" data-testid="friend-where">
          {!location?.position ? (
            <p className="text-sm font-bold text-ink-soft">{t("friend.noLocation")}</p>
          ) : (
            <>
              <p className="flex items-center gap-2 text-sm font-black">
                <span className="min-w-0 flex-1 truncate">📍 {place || t("friend.somewhere")}</span>
                {distance !== null && (
                  <span className="shrink-0 text-ink-soft">
                    {t("distanceAway", { distance: formatDistance(distance) })}
                  </span>
                )}
              </p>
              {blurred && (
                <p className="mt-1 text-xs leading-relaxed font-bold text-ink-soft">
                  {t("friend.blurred")}
                </p>
              )}
              {state === "stale" && (
                <p className="mt-1 text-xs leading-relaxed font-bold text-ink-soft">
                  {t("friend.stale", { age: compactAge(i18n, toMillis(location.recordedAt), now) })}
                </p>
              )}
              {state === "paused" && (
                <p className="mt-1 text-xs leading-relaxed font-bold text-ink-soft">
                  {t("friend.paused")}
                </p>
              )}
              {!mutual && own && seeEachOther(location, geo.GhostMode.PRECISE, now) && (
                // In the room of the way there: the switch that hid me stands below, and stays where it was pressed.
                <p className="mt-2 flex min-h-9 items-center text-xs leading-snug font-bold text-ink-soft">
                  {t("rules.hiddenFromThem")}
                </p>
              )}
              {mutual && own && (
                <div className="mt-2 flex min-h-9 items-center gap-2">
                  <ChoiceGroup
                    label={t("travel.mode")}
                    value={mode}
                    onChange={setMode}
                    className="flex gap-1"
                  >
                    {TRAVEL_MODES.map(({ mode: option, key }) => {
                      const Icon = TRAVEL_ICONS[key];
                      return (
                        <Choice
                          key={key}
                          value={option}
                          aria-label={t(`travel.${key}`)}
                          title={t(`travel.${key}`)}
                          className={cn(
                            "grid size-8 place-items-center rounded-full",
                            mode === option
                              ? "sticker-sm bg-brand text-on-brand"
                              : "text-ink-soft hover:bg-surface-3",
                          )}
                        >
                          <Icon className="size-4" />
                        </Choice>
                      );
                    })}
                  </ChoiceGroup>
                  <div
                    className="min-w-0 flex-1 text-right text-sm leading-tight font-black"
                    data-testid="travel-time"
                  >
                    {unreadBecause(directions) === "failed" ? (
                      <TextButton
                        busy={directions.isFetching}
                        onClick={() => tryAgain([directions])}
                      >
                        <TryingOver trying={directions.isFetching}>
                          {t("common:actions.retry")}
                        </TryingOver>
                      </TextButton>
                    ) : directions.isPending ? (
                      <Skeleton className="ml-auto h-5 w-24" />
                    ) : directions.data ? (
                      <>
                        {directions.data.provider === "estimate"
                          ? t("travel.about", {
                              time: travelTime(directions.data.durationSeconds, i18n.language),
                            })
                          : travelTime(directions.data.durationSeconds, i18n.language)}
                        <span className="ml-1.5 font-bold text-ink-soft">
                          {formatDistance(directions.data.distanceMeters)}
                        </span>
                      </>
                    ) : (
                      <span className="text-ink-soft">{t("travel.unknown")}</span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <FriendActions
        user={user}
        reach={friend.reach}
        name={name}
        mode={mode}
        onReel={() => push({ kind: "story", userId })}
      />

      <BumpHistory userId={userId} />

      <SheetSection
        title={t("ghost.forThisFriend", { name })}
        action={
          <TextButton onClick={() => push({ kind: "me", part: "ghost" })}>
            {t("ghost.openSettings")}
          </TextButton>
        }
      >
        <GhostForFriend userId={userId} />
      </SheetSection>
    </MapSheet>
  );
}

/** What I can do with them: the tiles, then what the card has controls of its own for. */
function FriendActions({
  user,
  reach,
  name,
  mode,
  onReel,
}: {
  user: common.UserSummary;
  reach: common.PersonReach | undefined;
  name: string;
  /** How I would get to them, as chosen beside the travel time. */
  mode: geo.TravelMode;
  onReel(): void;
}) {
  const { t } = useTranslation("map");
  const { offers, runs, dialogs } = useFriendActions(
    { user, name, relationship: identity.Relationship.FRIENDS, reach },
    "mapCard",
    { mode, runs: { reel: onReel } },
  );
  return (
    <>
      <SheetSection>
        <ActionTiles offers={offers} about={name} runs={runs} />
      </SheetSection>
      <SheetSection title={t("reactions.title")}>
        <ReactionBar userIds={[user.id]} />
      </SheetSection>
      <SheetSection title={t("nudge.title")}>
        <NudgeRow user={user} name={name} slots={offers.own} />
      </SheetSection>
      {dialogs}
    </>
  );
}

export function TextButton({
  children,
  busy,
  onClick,
}: {
  children: ReactNode;
  busy?: boolean;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      aria-busy={busy || undefined}
      onClick={onClick}
      className="flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-ink-soft hover:bg-surface-2 hover:text-ink"
    >
      {children}
    </button>
  );
}

/**
 * Knock taps stack until the finger pauses this long. People knock three to
 * five times a second, so a burst holds together on any phone, and the knock
 * still goes out soon after the last tap.
 */
const KNOCK_BURST_PAUSE_MS = 700;

const NUDGES = [
  { id: "bump", tone: "text-sun", hint: "nudge.bumpHint", rule: "nudge.bumpRule" },
  { id: "buzz", tone: "text-brand", hint: "nudge.buzzHint", rule: "nudge.buzzRule" },
  { id: "knock", tone: "text-coral", hint: "nudge.knockHint", rule: "nudge.knockHint" },
] as const;

/** Bump, buzz and knock, each saying when it works. */
function NudgeRow({
  user,
  name,
  slots,
}: {
  user: common.UserSummary;
  name: string;
  slots: readonly Slot[];
}) {
  const { t } = useTranslation("map");
  const reasonOf = useReason(slots);
  const myId = useMe()?.user?.id;
  const [buzzing, setBuzzing] = useState(false);
  const [knocks, setKnocks] = useState(0);
  const knockTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendingKnocks = useRef(0);
  useEffect(() => () => clearTimeout(knockTimer.current), []);

  // Quick taps stack into one knock burst, like knocking on a door.
  const stackKnock = () => {
    pendingKnocks.current = Math.min(20, pendingKnocks.current + 1);
    setKnocks(pendingKnocks.current);
    clearTimeout(knockTimer.current);
    knockTimer.current = setTimeout(() => {
      const count = pendingKnocks.current;
      pendingKnocks.current = 0;
      setKnocks(0);
      void knock({ user, name }, count);
    }, KNOCK_BURST_PAUSE_MS);
  };

  const press = {
    bump: () => void tryBump(myId),
    buzz: () => {
      setBuzzing(true);
      void buzz({ user, name }).finally(() => setBuzzing(false));
    },
    knock: stackKnock,
  };
  return (
    <div className="grid grid-cols-3 gap-2">
      {NUDGES.map(({ id, tone, hint, rule }) => {
        const slot = slots.find((candidate) => candidate.id === id);
        if (!slot) return null;
        const reason = reasonOf(slot);
        const refusal = reason && `${t(rule)} ${reason}`;
        return (
          <NudgeTile
            key={id}
            testId={`nudge-${id}`}
            icon={<ActionIcon name={slot.icon} className={cn("size-5", tone)} />}
            label={id === "knock" && knocks > 0 ? `${t(slot.label)} ×${knocks}` : t(slot.label)}
            hint={refusal ?? t(hint)}
            // What it says once this sheet's own switch hides me from them, which stands right below.
            hidden={rule === hint ? undefined : `${t(rule)} ${t("rules.needPrecise")}`}
            unavailable={refusal !== undefined}
            busy={id === "buzz" && buzzing}
            onClick={() => (refusal ? explain(refusal) : press[id]())}
          />
        );
      })}
    </div>
  );
}

function NudgeTile({
  icon,
  label,
  hint,
  hidden,
  unavailable,
  busy,
  onClick,
  testId,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  hidden?: string;
  unavailable?: boolean;
  busy?: boolean;
  onClick(): void;
  testId: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      aria-disabled={unavailable || undefined}
      aria-busy={busy || undefined}
      className={cn(
        "pressable flex flex-col items-center gap-1 rounded-2xl bg-surface-2 px-1.5 py-2.5 text-center",
        unavailable && "bg-transparent outline-2 -outline-offset-2 outline-line outline-dashed",
      )}
    >
      <span className={cn(unavailable && "opacity-50")}>{icon}</span>
      <span className="text-xs font-black">{label}</span>
      <SteadyText
        others={hidden ? [hidden] : []}
        className="text-[10px] leading-snug font-bold text-ink-soft"
      >
        {hint}
      </SteadyText>
    </button>
  );
}

function BumpHistory({ userId }: { userId: string }) {
  const { t, i18n } = useTranslation("map");
  const bumps = useQuery(bumpsQuery(interactionClient, userId));
  if (notRead(bumps)) return <NotRead compact query={bumps} namespace="map" loading={<Held />} />;
  const { data } = bumps;
  if (data.length === 0) return null;
  return (
    <SheetSection title={t("bump.history", { count: data[0]?.pairCount ?? data.length })}>
      <ul className="space-y-1">
        {data.map((bump) => (
          <li key={bump.id}>
            <Row
              leading={<span aria-hidden>⚡</span>}
              title={bump.placeName || t("bump.somewhere")}
              trailing={
                <span className="text-sm text-ink-soft">
                  {compactAge(i18n, toMillis(bump.createdAt))}
                </span>
              }
            />
          </li>
        ))}
      </ul>
    </SheetSection>
  );
}

/** How one friend sees me, and the three ways to choose from. */
export function GhostForFriend({ userId }: { userId: string }) {
  const ghost = useGhostSettings();
  const now = useServerNow(10_000);
  if (notRead(ghost))
    return (
      <NotRead compact query={ghost} namespace="map" loading={<Skeleton className="h-20" />} />
    );
  return <GhostQuickPick userIds={[userId]} current={ghostRuleFor(ghost.data, userId, now)} />;
}

/** Sets how the given friends (or, with none, everyone) see me, and says so. */
export function useSetGhost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (asked: { userIds: string[]; mode: geo.GhostMode; durationSeconds: number }) =>
      locationClient().setGhostMode(asked),
    onSuccess: (response, { mode }) => {
      if (response.settings) queryClient.setQueryData(mapKeys.ghost, response.settings);
      say(MAP_ANSWERS, GHOST_SAID[ghostModeKey(mode)], {}, { id: "ghost-set" });
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "map" }));
      // Whatever happened, show what the server has now.
      void queryClient.invalidateQueries({ queryKey: mapKeys.ghost });
    },
  });
}

/** One tap sets how precisely the given friends (or, with none, everyone) see me. */
export function GhostQuickPick({
  userIds,
  current,
  durationSeconds = 0,
}: {
  userIds: string[];
  current: geo.GhostMode;
  durationSeconds?: number;
}) {
  const { t } = useTranslation("map");
  const set = useSetGhost();
  // The selected card is what the server has. A change in flight shows as "working" on its
  // card and only becomes the selection once the server agreed.
  const pending = set.isPending ? set.variables.mode : undefined;
  return (
    <ChoiceGroup
      label={t("ghost.title")}
      value={current}
      // Not off meanwhile, which would take the focus from the one just chosen.
      onChange={(mode) => set.isPending || set.mutate({ userIds, mode, durationSeconds })}
      className="grid grid-cols-3 gap-1.5"
    >
      {GHOST_MODES.map(({ mode, key, emoji }) => (
        <Choice
          key={key}
          value={mode}
          aria-busy={pending === mode || undefined}
          data-testid={`ghost-${key}`}
          className={cn(
            "pressable relative flex flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-center",
            current === mode ? "sticker-sm bg-brand text-on-brand" : "bg-surface-2",
            pending === mode && "outline-2 outline-brand outline-dashed",
          )}
        >
          {pending === mode && <Spinner className="absolute top-1.5 right-1.5 size-3.5" />}
          <span className="text-xl" aria-hidden>
            {emoji}
          </span>
          <span className="text-xs font-black">{t(`ghost.mode.${key}`)}</span>
        </Choice>
      ))}
    </ChoiceGroup>
  );
}
