import { useQueryClient } from "@tanstack/react-query";
import { maxItems, video } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { unreadBecause } from "@tokuly/core/query";
import {
  differsFromShared,
  PARTY_END_REASON_KEYS,
  PARTY_SYNC_INTERVAL_MS,
  type PartyExit,
  partyHref,
  syncAction,
  videoKeys,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { useEventListener } from "expo";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import {
  DoorOpen,
  ListVideo,
  Lock,
  Maximize,
  MoreVertical,
  PartyPopper,
  Play,
  Power,
  UserPlus,
  Users,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { HeaderControls } from "#/components/header-controls";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { EmptyState, Skeleton } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { TryAgain } from "#/components/try-again";
import { InviteSheet } from "#/features/invites/sheet";
import { takePlaceOf } from "#/features/navigation/tabs-under";
import { webLink } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useSharedFilm } from "#/lib/film-heard";
import { useLayout } from "#/lib/layout";
import { ARTWORK, pictureUrl } from "#/lib/picture";
import { useRenditionLimit } from "#/lib/playback";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { holdFilm } from "#/platform/film-hold";
import { CaptionsButton, useCaptions, useStreams } from "../captions";
import { alertError, useVideo } from "../data";
import { useReplacedFile } from "../replaced";
import { ChangeVideoSheet } from "./change-video-sheet";
import { PartyChat } from "./chat";
import { type PartyRoom, usePartyRoom } from "./data";
import { PartyMembers } from "./members";
import { PartyFrame, PartyWords } from "./party-frame";

const { PartyRole } = video;

/** Friends that can be invited in one go. */
const MAX_INVITES = maxItems(video.InviteToPartyRequestSchema, "userIds");

/** A step between two time updates longer than this is a seek, not playback moving on. */
const SEEK_SECONDS = 2;

/**
 * A watch party's room, as on the web: the video, played in step with the
 * host; the chat; the people in it. The host and co-hosts drive playback
 * with the player's own controls — everyone else's player has none and
 * follows, and says so.
 */
export function PartyRoomView({
  session,
  onRejoin,
}: {
  /** The seat this viewer got from creating or joining the party. */
  session: video.PartySession;
  /** Takes a seat again after being dropped for silence. */
  onRejoin(): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const room = usePartyRoom(session);
  const { state } = room;
  const { party } = state;
  const viewer = state.self;
  const [panel, setPanel] = useState<"chat" | "members">("chat");
  const [inviting, setInviting] = useState(false);
  const [changing, setChanging] = useState(false);
  const [menu, setMenu] = useState(false);

  // In the place of every video's page under it, whose player would play on under the party's. Only
  // now: who looks at an invitation and goes back is at their video again.
  useEffect(() => takePlaceOf("watch/[videoId]"), []);

  const wide = useLayout().widthClass !== "compact";
  const isHost = viewer.role === PartyRole.HOST;
  const canControl = isHost || viewer.role === PartyRole.COHOST;
  const videoId = party.video?.id ?? "";
  const details = useVideo(videoId);
  // A replaced file is read again; keeping in step with the party puts the player back where it was.
  useReplacedFile(videoId || undefined, videoId);
  const playable = details.data?.playback ? details.data : undefined;

  const toVideo = () => {
    queryClient.removeQueries({ queryKey: videoKeys.party(party.code) });
    const shortId = party.video?.shortId;
    router.replace(shortId ? `/watch/${shortId}` : "/watch");
  };
  const leave = async () => {
    await room.seat.leave();
    toVideo();
  };
  const end = async () => {
    try {
      await room.client.endParty({ partyId: party.id });
    } catch (error) {
      alertError(error);
      return REFUSED;
    }
  };
  const setGuests = async (allowGuests: boolean) => {
    try {
      await room.client.updateParty({ partyId: party.id, allowGuests });
      say(VIDEO_ANSWERS, allowGuests ? "party.guestsOn" : "party.guestsOff");
      void room.seat.reload();
    } catch (error) {
      alertError(error);
    }
  };

  if (state.exit && state.exit.kind !== "left")
    return (
      <Farewell
        exit={state.exit}
        item={party.video}
        onRejoin={onRejoin}
        onVideo={party.video ? toVideo : undefined}
      />
    );

  const actions: SheetAction[] = [
    ...(canControl && !wide
      ? [
          {
            key: "change-video",
            label: t("party.change.title"),
            icon: <ListVideo size={20} color={colors.ink} />,
            onPress: () => setChanging(true),
          },
        ]
      : []),
    ...(isHost
      ? [
          {
            key: "guests",
            label: party.allowGuests ? t("party.disallowGuests") : t("party.allowGuestsAction"),
            icon: <Users size={20} color={colors.ink} />,
            onPress: () => void setGuests(!party.allowGuests),
          },
        ]
      : []),
    {
      key: "leave",
      label: t("common:people.leave"),
      icon: <DoorOpen size={20} color={colors.ink} />,
      onPress: () => void leave(),
    },
    ...(isHost
      ? [
          {
            key: "end",
            label: t("party.end"),
            icon: <Power size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () =>
              void confirm({
                title: t("party.confirmEnd"),
                description: t("party.confirmEndBody"),
                confirmLabel: t("party.end"),
                danger: true,
                send: () => end(),
              }),
          },
        ]
      : []),
  ];

  return (
    <>
      <PartyFrame
        testID="party-room"
        item={party.video}
        count={t("party.watching", { count: party.memberCount })}
        actions={
          <HeaderControls
            before={
              // In its room before it is offered: whoever becomes the host sees nothing move. A phone has it in the menu.
              wide && (
                <IconButton
                  testID="party-change-video"
                  look="bar"
                  icon={<ListVideo size={22} color={colors.ink} />}
                  label={t("party.change.title")}
                  hidden={!canControl}
                  onPress={() => setChanging(true)}
                />
              )
            }
            after={
              <IconButton
                testID="party-menu"
                look="bar"
                icon={<MoreVertical size={22} color={colors.ink} />}
                label={t("party.menu")}
                onPress={() => setMenu(true)}
              />
            }
          >
            {{
              words: t("party.invite.action"),
              icon: <UserPlus size={16} color={colors["on-brand"]} />,
              testID: "party-invite",
              onPress: () => setInviting(true),
            }}
          </HeaderControls>
        }
        stage={
          playable ? (
            <PartyPlayer
              key={videoId}
              item={playable}
              room={room}
              canControl={canControl}
              onPickNext={() => setChanging(true)}
            />
          ) : unreadBecause(details) === "failed" ? (
            <View
              accessibilityRole="alert"
              className="flex-1 items-center justify-center gap-3 p-4"
            >
              <Text className="text-center font-bold text-white">
                {errorMessage(details.error, { namespace: "video" })}
              </Text>
              <TryAgain size="sm" reads={[details]} />
            </View>
          ) : details.isPending ? (
            <Skeleton className="size-full rounded-none" />
          ) : (
            <View className="flex-1 items-center justify-center p-4">
              <Text testID="party-video-unavailable" className="text-center font-bold text-white">
                {t("party.videoUnavailable")}
              </Text>
            </View>
          )
        }
        head={
          <Tabs<"chat" | "members">
            testID="party-panel"
            value={panel}
            onChange={setPanel}
            items={[
              { value: "chat", label: t("party.chat.title") },
              {
                value: "members",
                label: t("party.members.title", { count: state.members.length }),
              },
            ]}
          />
        }
      >
        {panel === "chat" ? <PartyChat room={room} /> : <PartyMembers room={room} />}
      </PartyFrame>

      <ActionSheet visible={menu} actions={actions} onClose={() => setMenu(false)} />
      <InviteSheet
        at={inviting ? "invite" : undefined}
        onClose={() => setInviting(false)}
        room={{
          name: party.video?.title || t("party.title"),
          lead: party.allowGuests ? t("party.invite.leadGuests") : t("party.invite.leadMembers"),
          namespace: "video",
          fixedLink: webLink(partyHref(party.code)),
          friends: {
            taken: state.members.flatMap(({ user }) => (user ? [user.id] : [])),
            limit: MAX_INVITES,
            invite: async (userIds) => {
              await room.client.inviteToParty({ partyId: party.id, userIds });
              return userIds.length;
            },
          },
        }}
      />
      {canControl && (
        <ChangeVideoSheet
          visible={changing}
          onClose={() => setChanging(false)}
          room={room}
          onChanged={() => void room.seat.reload()}
        />
      )}
    </>
  );
}

/**
 * The party's video. Every change of the party's playback is applied at
 * once, and a slow check catches drift and a player that loaded late
 * (`syncAction`). A controlling member's own play, pause, seek or speed
 * change is told to the party; what their player did to follow the party is
 * not (`differsFromShared`), and neither is a player that waits for data: it
 * is not paused by anyone.
 */
function PartyPlayer({
  item,
  room,
  canControl,
  onPickNext,
}: {
  item: video.Video;
  room: PartyRoom;
  canControl: boolean;
  onPickNext(): void;
}) {
  const { colors } = useTheme();
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const summary = item.summary;
  const duration = summary?.durationSeconds ?? 0;
  const uri = useStreams(item);
  // Always the same address: a player given another starts over, for the whole party.
  const artwork = pictureUrl(item.playback?.poster ?? summary?.thumbnail, ARTWORK);
  const player = useVideoPlayer(
    uri
      ? {
          uri,
          ...(item.playback?.hlsUrl ? { contentType: "hls" as const } : {}),
          metadata: {
            title: summary?.title,
            artist: nameOf({ channel: summary?.channel }),
            artwork,
          },
        }
      : null,
    (created) => {
      created.timeUpdateEventInterval = 0.5;
    },
  );
  useRenditionLimit(player, item.playback);
  useSharedFilm(player);
  const locked = canControl ? null : t("party.locked");
  useEffect(() => holdFilm(player, locked), [player, locked]);
  const view = useRef<VideoView>(null);
  const captions = useCaptions(player, item.subtitles);
  /** Changes this member sent that the server has not answered yet: the player is left alone meanwhile. */
  const pending = useRef(0);
  const lastTime = useRef<number | null>(null);
  const [ended, setEnded] = useState(false);

  /** What the player is doing; nothing once it has been released. */
  const local = () => {
    try {
      return {
        positionSeconds: player.currentTime,
        playing: player.playing,
        rate: player.playbackRate,
        waiting: player.status === "loading",
      };
    } catch {
      return null;
    }
  };
  const serverNow = () => Date.now() + room.latest.current.clockOffsetMs;

  /** Brings this member's player in line with the party. */
  const sync = () => {
    const mine = local();
    if (!mine || pending.current > 0 || room.latest.current.exit) return;
    const action = syncAction(
      room.latest.current.playback,
      { positionSeconds: mine.positionSeconds, paused: !mine.playing, rate: mine.rate },
      serverNow(),
      duration,
    );
    if (action.rate !== undefined) player.playbackRate = action.rate;
    if (action.seekTo !== undefined) {
      player.currentTime = action.seekTo;
      // The jump is the party's, not this member's.
      lastTime.current = action.seekTo;
    }
    if (action.pause) player.pause();
    if (action.play) player.play();
  };
  const syncRef = useRef(sync);
  useEffect(() => {
    syncRef.current = sync;
  });
  const sequence = room.state.playback.sequence;
  // Runs again for each new playback state of the party.
  useEffect(() => {
    syncRef.current();
    const timer = setInterval(() => syncRef.current(), PARTY_SYNC_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [sequence]);

  /**
   * Something happened in a controlling member's player: if it is their doing, the party follows.
   * `moved` says the position jumped (a seek); otherwise only playing, paused and the speed count,
   * so a player that fell behind while it waited for data does not pull the party back.
   */
  const report = (moved: boolean) => {
    const mine = local();
    if (!canControl || !mine || room.latest.current.exit) return;
    const shared = room.latest.current.playback;
    const mineNow = {
      positionSeconds: mine.positionSeconds,
      paused: !mine.playing && !mine.waiting,
      rate: mine.rate,
    };
    const differs = moved
      ? differsFromShared(shared, mineNow, serverNow(), duration)
      : shared.playing === mineNow.paused || Math.abs(mineNow.rate - (shared.rate || 1)) > 0.001;
    if (!differs) return;
    pending.current += 1;
    room.seat
      .setPlayback({
        playing: !mineNow.paused,
        positionSeconds: Math.min(mineNow.positionSeconds, Math.max(0, duration - 0.1)),
        rate: mineNow.rate,
      })
      .catch(alertError)
      .finally(() => {
        pending.current -= 1;
      });
  };
  useEventListener(player, "playingChange", ({ isPlaying }) => {
    if (isPlaying) setEnded(false);
    report(false);
  });
  useEventListener(player, "playbackRateChange", () => report(false));
  useEventListener(player, "playToEnd", () => setEnded(true));
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    const before = lastTime.current;
    lastTime.current = currentTime;
    if (before !== null && Math.abs(currentTime - before) > SEEK_SECONDS) report(true);
  });

  return (
    <View className="flex-1">
      <VideoView
        ref={view}
        testID="party-player"
        player={player}
        style={{ flex: 1 }}
        contentFit="contain"
        nativeControls={canControl}
        fullscreenOptions={{ enable: true }}
      />
      {!canControl && (
        <View className="absolute top-2 right-2">
          <CaptionsButton
            subtitles={item.subtitles}
            trackId={captions.trackId}
            onSelect={captions.select}
          />
        </View>
      )}
      {locked && (
        <View className="absolute inset-x-2 bottom-2 flex-row items-center justify-between">
          <View
            testID="party-locked"
            className="flex-row items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5"
          >
            <Lock size={12} color="#ffffff" />
            <Text className="text-xs font-bold text-white">{locked}</Text>
          </View>
          <IconButton
            testID="party-fullscreen"
            look="glass"
            icon={<Maximize size={18} color="#ffffff" />}
            label={t("player.fullscreenOn")}
            onPress={() => void view.current?.enterFullscreen()}
          />
        </View>
      )}
      {ended && (
        <View
          testID="party-end-screen"
          className="absolute inset-0 items-center justify-center bg-black/70 p-4"
        >
          {canControl ? (
            <Button
              center
              testID="party-pick-next"
              icon={<ListVideo size={18} color={colors["on-brand"]} />}
              onPress={onPickNext}
            >
              {t("party.change.next")}
            </Button>
          ) : (
            <Text className="max-w-xs text-center text-sm font-bold text-white">
              {t("party.waitForHost")}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

/** What is left of the room once the viewer is no longer in it. */
function Farewell({
  exit,
  item,
  onRejoin,
  onVideo,
}: {
  exit: PartyExit;
  item?: video.VideoSummary;
  onRejoin(): void;
  onVideo?(): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const words =
    exit.kind === "removed"
      ? { emoji: "🚪", title: t("party.removed.title"), body: t("party.removed.body") }
      : exit.kind === "timedOut"
        ? { emoji: "😴", title: t("party.timedOut.title"), body: t("party.timedOut.body") }
        : {
            emoji: "👋",
            title: t("party.ended.title"),
            body:
              exit.kind === "ended"
                ? t(PARTY_END_REASON_KEYS[exit.reason] ?? "party.ended.generic")
                : undefined,
          };
  return (
    <PartyFrame testID="party-farewell" item={item}>
      <PartyWords>
        <EmptyState
          {...words}
          action={
            <View className="flex-row flex-wrap justify-center gap-2">
              {exit.kind === "timedOut" && (
                <Button
                  testID="party-rejoin"
                  icon={<PartyPopper size={16} color={colors["on-brand"]} />}
                  onPress={onRejoin}
                >
                  {t("party.timedOut.rejoin")}
                </Button>
              )}
              {onVideo && (
                <Button
                  testID="party-keep-watching"
                  variant="secondary"
                  icon={<Play size={16} color={colors.ink} />}
                  onPress={onVideo}
                >
                  {t("party.keepWatching")}
                </Button>
              )}
            </View>
          }
        />
      </PartyWords>
    </PartyFrame>
  );
}
