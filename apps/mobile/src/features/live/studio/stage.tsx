import { RTCView } from "@livekit/react-native-webrtc";
import { useQueryClient } from "@tanstack/react-query";
import { common, errorReason, live, toMillis } from "@tokuly/api";
import { AFTER, REFUSED } from "@tokuly/core/actions";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import {
  ARCHIVE_NOTES,
  archiveState,
  audienceMissing,
  createStage,
  editedForm,
  firstSource,
  liveKeys,
  newStreamChat,
  newStreamForm,
  plannedAt,
  refreshStream,
  STAGE_ACTION_KEYS,
  STREAM_END_REASON_KEYS,
  type StageEdits,
  type StageSource,
  saveStage,
  secondEncoderUntil,
  settledEdits,
  stageChanged,
  stageView,
  startOnceArrived,
  storeStream,
  streamForm,
  studioCameraQuestion,
  TITLE_LENGTH,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { MediaSessionError } from "@tokuly/webrtc/session";
import { router, Stack } from "expo-router";
import {
  ChevronDown,
  EllipsisVertical,
  ExternalLink,
  KeyRound,
  Mic,
  MicOff,
  Pencil,
  RefreshCw,
  Settings2,
  Square,
  Swords,
  Trash2,
  VideoOff,
  X,
} from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { useUnsavedGuard } from "#/components/leave-guard";
import { PermissionNote, usePermission } from "#/components/permission";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import { ScrollView } from "#/components/scroll-view";
import { TextInput } from "#/components/sheet-text";
import { DarkStage } from "#/components/stage";
import { toast } from "#/components/toast";
import { useNextStep } from "#/features/engagement/next-step";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { useNowUntil } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { explain, say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { openPermissionSettings } from "#/platform/permissions";
import { thumbnailOf, useFormatMoment } from "../parts";
import { LivePlayer } from "../player";
import {
  closeBroadcast,
  flipCamera,
  openBroadcast,
  setMuted,
  startPublishing,
  stopPublishing,
  useBroadcast,
} from "./broadcast";
import { IngestPanel } from "./ingest-panel";
import { StatusChip } from "./parts";
import { RaidSheet } from "./raid-sheet";
import { AudienceSheet, StageSettings } from "./stage-settings";

const { StreamStatus } = live;

/** What a stream that is not made yet starts out with. */
export interface NewStream {
  channel: common.ChannelSummary | undefined;
  /** The channel's last stream, for its settings. */
  last: live.Stream | null;
  /** False while those of another channel are read. */
  ready: boolean;
  /** The choice of channel, for someone with several. */
  channels: ReactNode;
}

const GLASS = "border border-white/25 bg-black/55";

/**
 * The stage, as on the web: the picture that is (or will be) sent, and over it the title, the
 * audience, the settings and one button. Every one of them keeps its place from before the stream
 * exists until after it is over; what is happening is always said in the line above the button.
 */
export function Stage({
  stream,
  fresh,
  onMade,
  inFront,
}: {
  stream: live.Stream | undefined;
  fresh: NewStream;
  /** The stream was made here: this screen is its control room from now on. */
  onMade(shortId: string): void;
  /** Its pane is shown, and no other screen is over it. */
  inFront: boolean;
}) {
  const formatMoment = useFormatMoment();
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const me = useMe();
  const zone = me?.timeZone || DEFAULT_TIME_ZONE;
  const summary = stream?.summary;
  const streamId = summary?.id ?? "";
  const status = summary?.status ?? StreamStatus.UPCOMING;
  const ended = status === StreamStatus.ENDED;
  const onAir = status === StreamStatus.LIVE;
  const connected = Boolean(stream?.studio?.encoderConnected);

  // ── What the stream is set up with ──
  const [now] = useState(() => Date.now());
  const [edits, setEdits] = useState<StageEdits>({});
  const before = stream
    ? streamForm(stream, zone, { now })
    : newStreamForm(
        fresh.last,
        t("stage.defaultTitle", { name: nameOf({ channel: fresh.channel }) }),
        zone,
        { now },
      );
  const form = editedForm(before, edits);
  const chat = edits.chat ?? stream?.chat ?? newStreamChat(fresh.last);
  useUnsavedGuard(stageChanged(stream, before, edits, zone));

  /** Why the last thing that was tried did not work, in the line above the button. */
  const [problem, setProblem] = useState("");
  const [open, setOpen] = useState<"audience" | "settings" | "menu" | "raid" | null>(null);
  /** The server and the key are asked for: read only then, and gone when the person is done. */
  const [keyShown, setKeyShown] = useState(false);
  const [busy, setBusy] = useState(false);

  // ── The picture ──
  const { phase, media, front, muted, problem: capture, lost } = useBroadcast();
  const [chosen, setChosen] = useState<StageSource>(() => firstSource(stream));
  const [sentHere, setSentHere] = useState(false);
  const sending = phase === "publishing";
  // Software (or another device of theirs) sends to this stream: the phone's camera stays off.
  const elsewhere = connected && phase !== "publishing" && phase !== "connecting" && !sentHere;
  const source: StageSource = elsewhere ? "encoder" : chosen;
  // Nothing opens by itself: our explanation first, the system's prompt from its button.
  const camera = usePermission("camera");
  const microphone = usePermission("microphone");
  const missing =
    camera.state !== "granted" ? camera : microphone.state !== "granted" ? microphone : null;
  const wanted = !ended && source === "camera" && missing === null;
  useEffect(() => {
    if (!wanted) return void closeBroadcast();
    const account = currentAccount();
    if (account) void openBroadcast(account);
  }, [wanted]);

  const whyOf = (error: unknown) =>
    error instanceof MediaSessionError
      ? t(error.status === 0 ? "publish.unreachable" : "publish.refused")
      : errorMessage(error, { namespace: "live" });
  /** One thing at a time, its refusal in the line above the button, or as `tell` says it. */
  const act = async (work: () => Promise<void>, tell: (why: string) => void = setProblem) => {
    setBusy(true);
    setProblem("");
    try {
      await work();
    } catch (error) {
      tell(whyOf(error));
      return REFUSED;
    } finally {
      setBusy(false);
    }
  };

  /** Saves changes to the stream; on one that is not made yet they wait on the screen. */
  const save = async (changes: StageEdits) => {
    if (!stream) return setEdits((current) => ({ ...current, ...changes }));
    try {
      const saved = await asAccount(({ api }) =>
        saveStage(
          () => api.service(live.LiveStreamService),
          () => api.service(live.LiveChatService),
          stream,
          before,
          changes,
          zone,
        ),
      );
      if (!saved) return;
      storeStream(queryClient, saved);
      setEdits((current) => settledEdits(current, changes));
      say(LIVE_ANSWERS, "form.saved");
    } catch (error) {
      // It went on air unseen: read again, the start is let go of and the rest can be saved.
      if (errorReason(error) === "STREAM_ALREADY_STARTED") refreshStream(queryClient, streamId);
      throw error;
    }
  };

  const map = useOnTheMap();
  /** Makes the stream the screen shows; `undefined` once another account is in use. */
  const make = async (): Promise<live.Stream | undefined> => {
    const made = await asAccount(({ api }) =>
      createStage(() => api.service(live.LiveStreamService), fresh.channel?.id ?? "", {
        form,
        chat,
        zone,
        onMap: map.onMap && !form.scheduled,
      }),
    );
    if (!made) return undefined;
    storeStream(queryClient, made);
    setEdits((current) => settledEdits(current, edits));
    onMade(made.summary?.shortId ?? "");
    return made;
  };

  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const goLive = () =>
    act(async () => {
      const controller = new AbortController();
      abort.current = controller;
      const { signal } = controller;
      const owner = currentAccount();
      const target = (stream ?? (await make()))?.summary?.id;
      if (!target || !owner) return;
      if (source !== "encoder") {
        setSentHere(true);
        await startPublishing(owner, target);
      }
      try {
        const started = await asAccount(
          ({ api }) =>
            startOnceArrived(
              () =>
                api.service(live.LiveStreamService).startStream({ streamId: target }, { signal }),
              signal,
            ),
          owner,
        );
        if (started) storeStream(queryClient, started.stream);
      } catch (error) {
        // Not on air: nothing is sent behind the person's back.
        stopPublishing();
        if (!signal.aborted) throw error;
      }
    });
  /** Makes the stream alone: a planned one, or one whose key software needs. */
  const prepare = (then: () => void) =>
    act(async () => {
      if (await make()) then();
    });
  /** The server and the key, for software: they belong to a stream, so it is made for them. */
  const showKey = () => {
    if (stream) setKeyShown(true);
    else void prepare(() => setKeyShown(true));
  };
  const askEnd = () =>
    void confirm({
      title: t(onAir ? "control.endTitle" : "control.cancelTitle"),
      description: t(
        onAir
          ? stream?.autoArchive
            ? "control.endBodyArchive"
            : "control.endBody"
          : "control.cancelBody",
      ),
      confirmLabel: t(onAir ? "control.end" : "control.cancel"),
      danger: true,
      send: () =>
        act(async () => {
          const answer = await asAccount(({ api }) =>
            api.service(live.LiveStreamService).endStream({ streamId }),
          );
          if (answer) storeStream(queryClient, answer.stream);
        }, toast.error),
    });
  const askDelete = () =>
    void confirm({
      title: t("control.deleteTitle"),
      description: t("control.deleteBody"),
      confirmLabel: t("control.delete"),
      danger: true,
      send: () =>
        act(async () => {
          const done = await asAccount(({ api }) =>
            api.service(live.LiveStreamService).deleteStream({ streamId }),
          );
          if (!done) return;
          queryClient.removeQueries({ queryKey: liveKeys.streams });
          void queryClient.invalidateQueries({ queryKey: liveKeys.lists });
          say(LIVE_ANSWERS, "control.deleted");
          router.replace("/live");
        }, toast.error),
    });

  // ── The one button ──
  const clock = useNowUntil(secondEncoderUntil(stream));
  const view = stageView({
    stream,
    source,
    phase: phase === "connecting" ? "connecting" : sending ? "sending" : "idle",
    picture: phase === "ready",
    scheduled: form.scheduled,
    now: clock,
  });
  const press = () => {
    if (view.action === "goLive" || view.action === "resume") void goLive();
    else if (view.action === "schedule") void prepare(() => say(LIVE_ANSWERS, "form.created"));
    else if (view.action === "end") askEnd();
    else if (view.action === "results")
      router.push(`/studio/live/${summary?.shortId}/analytics` as never);
    else router.replace("/studio/live/new");
  };
  const audience = t(`audience:who.${audienceOf(PUBLISHED_FOR, form.visibility)}.label`);
  const endReason = stream?.studio && STREAM_END_REASON_KEYS[stream.studio.endReason];
  // While the answer is on its way the line says so, whatever step it is at.
  const noteKey =
    busy && (view.action === "goLive" || view.action === "resume") && source !== "encoder"
      ? "connecting"
      : view.note === "onAir"
        ? "onAirPhone"
        : view.note;
  const wrong = problem || (lost && !busy ? t("publish.lost") : "");
  const note =
    wrong ||
    (view.note === "over" && endReason ? t(`endReason.${endReason}`) : t(`stage.note.${noteKey}`));
  const planned = plannedAt(stream);
  const share = useShareSheet(
    { type: common.SubjectType.LIVE_STREAM, id: streamId },
    { title: summary?.title },
  );
  const onAirNext = useNextStep(AFTER.wentLive, { share: share.open });
  const endedNext = useNextStep(AFTER.liveEnded);
  const recording = stream?.archiveVideoId;
  const recorded = stream && archiveState(stream);
  const nextStep = (
    onAir
      ? onAirNext({ post: { kind: "stream", id: summary?.shortId ?? "" } })
      : ended && recording
        ? endedNext({ post: { kind: "video", id: recording } })
        : undefined
  )?.action;

  const menu: SheetAction[] = !summary
    ? []
    : [
        {
          key: "control-open-page",
          label: t("control.openPage"),
          icon: <ExternalLink size={20} color={colors.ink} />,
          onPress: () => router.push(`/live/${summary.shortId}` as never),
        },
        ...(source === "encoder" && !ended
          ? [
              {
                key: "ingest-open",
                label: t("ingest.open"),
                icon: <KeyRound size={20} color={colors.ink} />,
                onPress: showKey,
              },
            ]
          : []),
        ...(onAir
          ? [
              {
                key: "control-raid",
                label: t("raid.action"),
                icon: <Swords size={20} color={colors.ink} />,
                onPress: () => setOpen("raid"),
              },
            ]
          : []),
        ended
          ? {
              key: "control-delete",
              label: t("control.delete"),
              icon: <Trash2 size={20} color={colors["word-danger"]} />,
              destructive: true,
              onPress: askDelete,
            }
          : {
              key: "control-end",
              label: t(onAir ? "control.end" : "control.cancel"),
              icon: onAir ? (
                <Square size={20} color={colors["word-danger"]} />
              ) : (
                <X size={20} color={colors["word-danger"]} />
              ),
              destructive: true,
              disabled: busy,
              onPress: askEnd,
            },
      ];

  return (
    <DarkStage testID="stage" bars="bottom">
      <Stack.Screen
        options={{
          headerRight: () => (
            <View className="flex-row items-center gap-1">
              <StatusChip status={status} />
              <IconButton
                testID="stage-menu"
                look="bar"
                label={t("stage.more")}
                disabled={menu.length === 0}
                icon={<EllipsisVertical size={22} color={colors.ink} />}
                onPress={() => setOpen("menu")}
              />
            </View>
          ),
        }}
      />
      {source === "camera" && media && (
        <View className="absolute inset-0">
          <RTCView
            streamURL={media.toURL()}
            objectFit="contain"
            mirror={front}
            style={{ width: "100%", height: "100%" }}
          />
        </View>
      )}

      <View className="gap-2 p-4">
        <Scrim from="top" style={{ bottom: -SCRIM_FADE }} />
        <View className={`h-12 flex-row items-center gap-2 rounded-2xl px-4 ${GLASS}`}>
          <TextInput
            testID="form-title"
            accessibilityLabel={t("form.title")}
            value={form.title}
            maxLength={TITLE_LENGTH}
            returnKeyType="done"
            className="h-full flex-1 p-0 text-base font-black text-white"
            onChangeText={(title) => setEdits((current) => ({ ...current, title }))}
            onEndEditing={() => {
              const title = edits.title?.trim();
              if (title === undefined) return;
              // Emptied, or as it was: the name it has stays.
              if (title === "" || title === before.title)
                setEdits(({ title: _title, ...rest }) => rest);
              else if (stream)
                save({ title: edits.title }).catch((error) => setProblem(whyOf(error)));
            }}
          />
          <Pencil size={16} color="#ffffff" />
        </View>
        <View className="flex-row gap-2">
          <Pressable
            testID="stage-audience"
            accessibilityRole="button"
            accessibilityLabel={`${t("audience:title")}：${audience}`}
            onPress={() => setOpen("audience")}
            className={`h-11 flex-1 flex-row items-center gap-2 rounded-full px-4 active:opacity-70 ${GLASS}`}
          >
            <Text numberOfLines={1} className="flex-1 text-sm font-black text-white">
              {audience}
            </Text>
            <ChevronDown size={16} color="#ffffff" />
          </Pressable>
          <Pressable
            testID="stage-settings-open"
            accessibilityRole="button"
            onPress={() => setOpen("settings")}
            className={`h-11 flex-row items-center gap-2 rounded-full px-4 active:opacity-70 ${GLASS}`}
          >
            <Settings2 size={16} color="#ffffff" />
            <Text className="text-sm font-black text-white">{t("stage.settings")}</Text>
          </Pressable>
        </View>
        {/* Its room is there whether a start is planned or not. */}
        <Text testID="control-scheduled" numberOfLines={1} className="h-5 px-1 text-xs text-white">
          {planned === undefined ? "" : t("upcoming.startsAt", { time: formatMoment(planned) })}
        </Text>
      </View>

      <View className="flex-1">{middle()}</View>

      <View className="gap-3 px-4 pt-3" style={{ paddingBottom: 12 + insets.bottom }}>
        <Scrim from="bottom" style={{ top: -SCRIM_FADE }} />
        <View className={ended ? "opacity-0" : ""} pointerEvents={ended ? "none" : "auto"}>
          <ChoiceChips
            wrap
            testID="stage-source"
            label={t("stage.source")}
            value={source}
            options={[
              { value: "camera" as StageSource, label: t("publish.camera") },
              { value: "encoder" as StageSource, label: t("stage.encoder") },
            ]}
            onChange={(next) => {
              if (sending || busy || elsewhere) return explain(t("publish.stopFirst"));
              setProblem("");
              setKeyShown(false);
              setChosen(next);
            }}
          />
        </View>
        <View className="h-16 justify-center">
          <Text
            testID="stage-note"
            accessibilityRole={wrong ? "alert" : undefined}
            accessibilityLiveRegion="polite"
            numberOfLines={3}
            className={`text-sm leading-5 font-bold ${wrong ? "-mx-2 rounded-xl bg-black/55 px-2 text-sun" : "text-white"}`}
          >
            {note}
          </Text>
        </View>
        {/* Said as the stream is made; its room is the next step's once it is on air or over. */}
        <View>
          <View className={stream ? "opacity-0" : ""} pointerEvents={stream ? "none" : "auto"}>
            <OnTheMapSwitch
              place={map}
              dark
              idle={form.scheduled}
              disabled={stream !== undefined}
            />
          </View>
          {nextStep && (
            <View className="absolute inset-0 justify-center">
              <Button testID="stage-next" block variant="secondary" onPress={nextStep.onClick}>
                {nextStep.label}
              </Button>
            </View>
          )}
        </View>
        <View className="flex-row items-center gap-2">
          <RoundControl
            testID="broadcast-mute"
            label={t(muted ? "publish.unmuteMic" : "publish.muteMic")}
            disabled={!media}
            active={muted}
            onPress={() => setMuted(!muted)}
            icon={muted ? <MicOff size={22} color="#000000" /> : <Mic size={22} color="#ffffff" />}
          />
          <RoundControl
            testID="broadcast-flip"
            label={t("publish.flip")}
            disabled={!media}
            onPress={flipCamera}
            icon={<RefreshCw size={22} color="#ffffff" />}
          />
          <View className="flex-1">
            <Button
              testID="stage-action"
              block
              size="lg"
              variant={
                view.action === "end"
                  ? "danger"
                  : view.action === "results"
                    ? "secondary"
                    : "primary"
              }
              loading={busy}
              disabled={!view.ready || busy || audienceMissing(form) || (!stream && !fresh.ready)}
              accessibilityLabel={
                view.action === "goLive"
                  ? `${t("stage.goLive")} ${t("stage.goLiveTo", { audience })}`
                  : undefined
              }
              onPress={press}
            >
              {view.action === "goLive" ? (
                <View className="items-center">
                  <Text className="text-base font-black text-on-brand">{t("stage.goLive")}</Text>
                  <Text numberOfLines={1} className="text-xs font-bold text-on-brand">
                    {t("stage.goLiveTo", { audience })}
                  </Text>
                </View>
              ) : (
                t(STAGE_ACTION_KEYS[view.action])
              )}
            </Button>
          </View>
        </View>
      </View>

      <AudienceSheet
        visible={open === "audience"}
        onClose={() => setOpen(null)}
        stream={stream}
        form={form}
        onDone={save}
      />
      <StageSettings
        visible={open === "settings"}
        onClose={() => setOpen(null)}
        stream={stream}
        form={form}
        chat={chat}
        zone={zone}
        channels={stream ? undefined : fresh.channels}
        onDone={save}
      />
      <ActionSheet
        visible={open === "menu"}
        title={summary?.title}
        actions={menu}
        onClose={() => setOpen(null)}
      />
      {share.sheet}
      {onAir && open === "raid" && <RaidSheet streamId={streamId} onClose={() => setOpen(null)} />}
    </DarkStage>
  );

  /** Between the controls: why there is no picture yet, or what software sends. */
  function middle(): ReactNode {
    if (ended)
      return (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Text className="text-5xl">🎬</Text>
          {/* Its line stays when there is nothing left to say, so that the picture does not move. */}
          <Text
            className={`min-h-5 text-center text-sm font-bold ${recorded === "failed" ? "text-sun" : "text-white"}`}
          >
            {recorded && recorded !== "ready" && recorded !== "none"
              ? t(ARCHIVE_NOTES[recorded])
              : ""}
          </Text>
        </View>
      );
    if (source === "encoder") {
      // The key is held only while it can be seen: not under another pane or screen. It is drawn in
      // the screen itself, which is kept out of screenshots while it is up.
      if (stream && keyShown)
        return (
          inFront && (
            <ScrollView contentContainerClassName="gap-4 bg-surface p-4">
              <IngestPanel streamId={streamId} />
              <Button testID="ingest-close" block onPress={() => setKeyShown(false)}>
                {t("common:actions.close")}
              </Button>
            </ScrollView>
          )
        );
      // The streamer's own monitor: what viewers get, silent so that it does not echo.
      if (stream?.playback && connected)
        return (
          inFront && (
            <View testID="control-monitor" className="flex-1 justify-center">
              <LivePlayer
                playback={stream.playback}
                startedAtMs={summary?.startedAt ? toMillis(summary.startedAt) : Date.now()}
                lowLatency
                muted
                poster={summary && thumbnailOf(summary, 640)}
                onSessionLost={() => refreshStream(queryClient, streamId)}
              />
            </View>
          )
        );
      return (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Text className="text-center text-sm font-bold text-white">{t("stage.encoderLead")}</Text>
          <Button
            center
            testID="ingest-open"
            variant="secondary"
            loading={busy}
            icon={<KeyRound size={16} color={colors.ink} />}
            onPress={showKey}
          >
            {t("ingest.open")}
          </Button>
        </View>
      );
    }
    if (missing) {
      const kind = missing === camera ? "camera" : "microphone";
      const question = studioCameraQuestion(t, false);
      return (
        missing.state !== "checking" && (
          <ScrollView contentContainerClassName="grow justify-center">
            <PermissionNote
              kind={kind}
              state={missing.state === "granted" ? "checking" : missing.state}
              reason={kind === "camera" ? question.reason : undefined}
              fallback={question.fallback}
              onAllowed={missing.refresh}
            />
          </ScrollView>
        )
      );
    }
    if (media) return null;
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        {capture !== "" && <VideoOff size={32} color="#ffffff" />}
        <Text testID="broadcast-problem" className="text-center text-sm font-bold text-white">
          {t(
            capture === ""
              ? "publish.opening"
              : capture === "denied"
                ? "publish.deniedPhone"
                : `publish.${capture}`,
          )}
        </Text>
        {capture !== "" && (
          <Button
            center
            testID="broadcast-retry"
            size="sm"
            variant="secondary"
            onPress={() => {
              const account = currentAccount();
              if (capture === "denied") void openPermissionSettings();
              else if (account) void openBroadcast(account);
            }}
          >
            {t(capture === "denied" ? "publish.openSettings" : "stage.retry")}
          </Button>
        )}
      </View>
    );
  }
}

function RoundControl({
  icon,
  label,
  onPress,
  disabled,
  active = false,
  testID,
}: {
  icon: ReactNode;
  label: string;
  onPress(): void;
  disabled: boolean;
  active?: boolean;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      onPress={onPress}
      className={`size-14 items-center justify-center rounded-full active:opacity-70 ${active ? "bg-white" : GLASS} ${disabled ? "opacity-40" : ""}`}
    >
      {icon}
    </Pressable>
  );
}
