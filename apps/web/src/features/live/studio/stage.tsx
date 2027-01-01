import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { common, errorReason, live, toMillis } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import {
  ARCHIVE_NOTES,
  archiveState,
  audienceMissing,
  createStage,
  editedForm,
  firstSource,
  newStreamChat,
  newStreamForm,
  plannedAt,
  STAGE_ACTION_KEYS,
  type StageEdits,
  type StageSource,
  saveStage,
  secondEncoderUntil,
  settledEdits,
  stageChanged,
  stageView,
  startOnceArrived,
  streamForm,
  studioCameraQuestion,
  TITLE_LENGTH,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { canCaptureScreen, canPublish, MediaSessionError } from "@tokuly/webrtc";
import {
  BarChart3,
  ChevronDown,
  ExternalLink,
  KeyRound,
  Mic,
  MicOff,
  MonitorUp,
  MoreVertical,
  Pencil,
  Radio,
  RefreshCw,
  Settings2,
  Square,
  Swords,
  Trash2,
  VideoOff,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { useNameOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { PermissionNote } from "#/components/permission";
import { Button } from "#/components/ui/button";
import { Segmented } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { HeaderActions, HeaderButton, PageHeader } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { useShareEntries } from "#/features/engagement";
import { useNextStep } from "#/features/engagement/next-step";
import { LiveVideo } from "#/features/media";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { useAccountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useStandsOnBottom } from "#/lib/toast-room";
import { useNowUntil } from "#/lib/use-now-until";
import { useTranslation } from "#/lib/use-translation";
import { chatClient, liveKeys, refreshStream, storeStream, streamClient } from "../api";
import { END_REASON_KEYS } from "../labels";
import { formatMoment, imageUrl } from "../parts";
import { LivePlayer } from "../player/live-player";
import { IngestPanel } from "./ingest-panel";
import { RaidDialog } from "./raid-dialog";
import { StatusChip } from "./shared";
import { AudienceDialog, StageSettings } from "./stage-settings";
import { type Broadcast, useBroadcast } from "./use-broadcast";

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

/**
 * The stage: the picture that is (or will be) sent, and over it the title, the audience, the
 * settings and one button. Every one of them keeps its place from before the stream exists until
 * after it is over; what is happening is always said in the line above the button.
 */
export function Stage({
  stream,
  fresh,
  onMade,
  tabs,
  stageShown,
  side,
  below,
}: {
  stream: live.Stream | undefined;
  fresh: NewStream;
  /** The stream was made here: its address is about to be this page's. */
  onMade(shortId: string): void;
  /** The rail that switches between the stage and the panes on a phone. */
  tabs: ReactNode;
  stageShown: boolean;
  side: ReactNode;
  below: ReactNode;
}) {
  const nameOf = useNameOf();
  // With the words of the camera's permission: the stage opens on it (`Picture`).
  const { t, i18n } = useTranslation(["live", "permissions"]);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const zone = useAccountTimeZone();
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
  const guard = useLeaveGuard(stageChanged(stream, before, edits, zone));

  /** Why the last thing that was tried did not work, in the line above the button. */
  const [problem, setProblem] = useState("");
  const [open, setOpen] = useState<
    "audience" | "settings" | "encoder" | "end" | "delete" | "raid" | null
  >(null);

  const broadcast = useBroadcast({
    first: firstSource(stream),
    active: !ended,
    onLost: () => setProblem(t("publish.lost")),
  });
  // Software (or another device of theirs) sends to this stream: nothing of this one's is shown.
  const elsewhere = connected && !broadcast.sending && !broadcast.sentHere;
  const source: StageSource = elsewhere ? "encoder" : broadcast.source;

  /** Saves changes to the stream; on one that is not made yet they wait on the screen. */
  const save = async (changes: StageEdits) => {
    if (!stream) return setEdits((current) => ({ ...current, ...changes }));
    try {
      const saved = await saveStage(streamClient, chatClient, stream, before, changes, zone);
      storeStream(queryClient, saved);
      setEdits((current) => settledEdits(current, changes));
      say(LIVE_ANSWERS, "form.saved");
    } catch (error) {
      // It went on air unseen: read again, the start is let go of and the rest can be saved.
      if (errorReason(error) === "STREAM_ALREADY_STARTED") refreshStream(queryClient, streamId);
      throw error;
    }
  };
  const saveTitle = useMutation({
    mutationFn: save,
    onMutate: () => setProblem(""),
    onError: (error) => setProblem(errorMessage(error, { namespace: "live" })),
  });

  const map = useOnTheMap();
  /** Makes the stream the screen shows, whose address then becomes this page's. */
  const make = async (): Promise<live.Stream> => {
    const made = await createStage(streamClient, fresh.channel?.id ?? "", {
      form,
      chat,
      zone,
      onMap: map.onMap && !form.scheduled,
    });
    const shortId = made.summary?.shortId ?? "";
    storeStream(queryClient, made);
    setEdits((current) => settledEdits(current, edits));
    onMade(shortId);
    await guard.leave(() =>
      navigate({ to: "/studio/live/$streamId", params: { streamId: shortId }, replace: true }),
    );
    return made;
  };

  // Toasts stop above the controls at the foot.
  const foot = useStandsOnBottom<HTMLDivElement>();

  // ── The one button ──
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const go = useMutation({
    mutationFn: async () => {
      setProblem("");
      const controller = new AbortController();
      abort.current = controller;
      const { signal } = controller;
      const target = (stream ?? (await make())).summary?.id ?? "";
      if (source !== "encoder") await broadcast.send(target, signal);
      try {
        const start = () => streamClient().startStream({ streamId: target }, { signal });
        storeStream(queryClient, (await startOnceArrived(start, signal)).stream);
      } catch (error) {
        // Not on air: nothing is sent behind the person's back.
        broadcast.stop();
        throw error;
      }
    },
    onError: (error) => {
      if (abort.current?.signal.aborted) return;
      setProblem(
        error instanceof MediaSessionError
          ? t(error.status === 0 ? "publish.unreachable" : "publish.refused")
          : errorMessage(error, { namespace: "live" }),
      );
    },
  });
  /** Makes the stream alone: a planned one, or one whose key software needs. */
  const prepare = useMutation({
    mutationFn: make,
    onMutate: () => setProblem(""),
    onError: (error) => setProblem(errorMessage(error, { namespace: "live" })),
  });
  const end = useMutation({
    mutationFn: () => streamClient().endStream({ streamId }),
    // The line above the button says how it is now; a toast would only lie on it.
    onSuccess: (response) => {
      broadcast.stop();
      storeStream(queryClient, response.stream);
      setProblem("");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  const remove = useMutation({
    mutationFn: () => streamClient().deleteStream({ streamId }),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: liveKeys.streams });
      void queryClient.invalidateQueries({ queryKey: liveKeys.lists });
      say(LIVE_ANSWERS, "control.deleted");
      void guard.leave(() => navigate({ to: "/studio/live" }));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });

  const clock = useNowUntil(secondEncoderUntil(stream));
  const view = stageView({
    stream,
    source,
    phase: go.isPending ? "connecting" : broadcast.sending ? "sending" : "idle",
    picture: broadcast.media !== null,
    scheduled: form.scheduled,
    now: clock,
  });
  const audience = audienceOf(PUBLISHED_FOR, form.visibility);
  const AudienceIcon = AUDIENCE_ICONS[audience];
  const audienceName = t(`audience:who.${audience}.label`);
  const busy = go.isPending || prepare.isPending;
  const ready = view.ready && !busy && !audienceMissing(form) && (Boolean(stream) || fresh.ready);
  const press = () => {
    if (view.action === "goLive" || view.action === "resume") go.mutate();
    else if (view.action === "schedule")
      prepare.mutate(undefined, { onSuccess: () => say(LIVE_ANSWERS, "form.created") });
    else if (view.action === "end") setOpen("end");
    else if (view.action === "results")
      void navigate({
        to: "/studio/live/$streamId/analytics",
        params: { streamId: summary?.shortId ?? "" },
      });
    else void navigate({ to: "/studio/live/$streamId", params: { streamId: "new" } });
  };
  /** The server and the key, for software: they belong to a stream, so it is made for them. */
  const showKey = () => {
    if (stream) setOpen("encoder");
    else prepare.mutate(undefined, { onSuccess: () => setOpen("encoder") });
  };

  const planned = plannedAt(stream);
  const share = useShareEntries(
    { type: common.SubjectType.LIVE_STREAM, id: streamId },
    { title: summary?.title },
  );
  const onAirNext = useNextStep(AFTER.wentLive, { share: share.actions });
  const endedNext = useNextStep(AFTER.liveEnded);
  const recording = stream?.archiveVideoId;
  const nextStep = (
    onAir
      ? onAirNext({ post: { kind: "stream", id: summary?.shortId ?? "" } })
      : ended && recording
        ? endedNext({ post: { kind: "video", id: recording } })
        : undefined
  )?.action;
  const endReason = stream?.studio && END_REASON_KEYS[stream.studio.endReason];
  const note =
    problem ||
    (view.note === "over" && endReason
      ? t(`endReason.${endReason}`)
      : t(`stage.note.${view.note}`));

  const menu: MenuAction[] = !summary
    ? []
    : [
        {
          label: t("control.openPage"),
          icon: <ExternalLink />,
          onSelect: () =>
            void navigate({ to: "/live/$streamId", params: { streamId: summary.shortId } }),
        },
        ...(ended ? [] : [{ label: t("ingest.open"), icon: <KeyRound />, onSelect: showKey }]),
        ...(onAir
          ? [
              {
                label: t("raid.action"),
                icon: <Swords />,
                onSelect: () => setOpen("raid"),
              },
            ]
          : []),
        ...(ended
          ? [
              {
                label: t("control.delete"),
                icon: <Trash2 />,
                danger: true,
                onSelect: () => setOpen("delete"),
              },
            ]
          : [
              {
                label: t(onAir ? "control.end" : "control.cancel"),
                icon: onAir ? <Square /> : <X />,
                danger: true,
                disabled: busy,
                onSelect: () => setOpen("end"),
              },
            ]),
      ];

  return (
    <>
      <PageHeader
        sticky={false}
        width="full"
        back="/studio/live"
        title={t("studio.title")}
        actions={
          <HeaderActions>
            <StatusChip status={status} encoderConnected={connected && !broadcast.sending} />
            <Menu
              title={summary?.title ?? t("studio.title")}
              actions={menu}
              trigger={
                <HeaderButton
                  label={t("stage.more")}
                  disabled={menu.length === 0}
                  className="disabled:opacity-30"
                >
                  <MoreVertical className="size-5" />
                </HeaderButton>
              }
            />
          </HeaderActions>
        }
      />
      {tabs}
      <div className="flex min-h-0 flex-1">
        {/* The stage stays mounted while other panes show: leaving it must not stop the camera. */}
        <Scroller className={cn("min-w-0 flex-1 md:block", !stageShown && "hidden")}>
          <section
            className="relative isolate flex h-full min-h-[32rem] flex-col overflow-hidden bg-black text-white"
            data-testid="stage"
            data-source={source}
            data-note={view.note}
            data-action={view.action}
            data-sending={broadcast.sending}
          >
            <Picture
              stream={stream}
              source={source}
              broadcast={broadcast}
              ended={ended}
              onShowKey={showKey}
              preparing={prepare.isPending}
              onSessionLost={() => refreshStream(queryClient, streamId)}
            />

            <div className="pointer-events-none z-10 scrim-top p-4 pb-8 *:pointer-events-auto">
              <div className="mx-auto flex max-w-xl flex-col gap-2">
                <label className="flex h-12 items-center gap-2 rounded-2xl border border-white/25 bg-black/55 px-4 ring-white/70 focus-within:ring-2">
                  <input
                    aria-label={t("form.title")}
                    value={form.title}
                    maxLength={TITLE_LENGTH}
                    className="h-full min-w-0 flex-1 bg-transparent text-base font-black text-white outline-none"
                    onChange={(event) => {
                      const title = event.target.value;
                      setEdits((current) => ({ ...current, title }));
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.nativeEvent.isComposing)
                        event.currentTarget.blur();
                    }}
                    onBlur={() => {
                      const title = edits.title?.trim();
                      if (title === undefined) return;
                      // Emptied, or as it was: the name it has stays.
                      if (title === "" || title === before.title)
                        setEdits(({ title: _title, ...rest }) => rest);
                      else if (stream) saveTitle.mutate({ title: edits.title });
                    }}
                  />
                  <Pencil className="size-4 shrink-0" />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label={`${t("audience:title")}：${audienceName}`}
                    onClick={() => setOpen("audience")}
                    className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 text-sm font-bold hover:bg-black/75"
                    data-testid="stage-audience"
                  >
                    <AudienceIcon className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-start">{audienceName}</span>
                    <ChevronDown className="size-4 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen("settings")}
                    className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/25 bg-black/55 px-4 text-sm font-bold hover:bg-black/75"
                  >
                    <Settings2 className="size-4" />
                    {t("stage.settings")}
                  </button>
                </div>
                {/* Its room is there whether a start is planned or not. */}
                <p className="h-5 truncate px-1 text-xs font-bold">
                  {planned !== undefined &&
                    t("upcoming.startsAt", {
                      time: formatMoment(planned, i18n.language),
                    })}
                </p>
              </div>
            </div>

            <div
              ref={foot}
              className="pointer-events-none z-10 mt-auto scrim-bottom p-4 pt-8 pb-safe *:pointer-events-auto"
            >
              <div className="mx-auto flex max-w-xl flex-col gap-3">
                <Segmented
                  dark
                  label={t("stage.source")}
                  value={source}
                  onChange={(next) => {
                    setProblem("");
                    broadcast.choose(next);
                  }}
                  disabled={busy || broadcast.sending || elsewhere || ended}
                  className={cn("w-full", ended && "invisible")}
                  options={[
                    {
                      value: "camera" as StageSource,
                      label: t("publish.camera"),
                      disabled: !canPublish(),
                    },
                    // Phones' browsers share no screen: it is not offered there.
                    ...(canCaptureScreen()
                      ? [{ value: "screen" as StageSource, label: t("publish.screen") }]
                      : []),
                    { value: "encoder" as StageSource, label: t("stage.encoder") },
                  ]}
                />
                <p
                  className={cn(
                    "line-clamp-3 flex min-h-15 items-center text-sm leading-5 font-bold",
                    problem && "-mx-2 rounded-xl bg-black/55 px-2 on-media text-sun",
                  )}
                  role={problem ? "alert" : "status"}
                  data-testid="stage-note"
                >
                  {note}
                </p>
                {/* Said as the stream is made; its room is the next step's once it is on air or over. */}
                <div className="relative">
                  <OnTheMapSwitch
                    place={map}
                    dark
                    idle={form.scheduled}
                    className={cn(stream && "invisible")}
                  />
                  {nextStep && (
                    <Button
                      variant="secondary"
                      className="absolute inset-x-0 top-1/2 -translate-y-1/2"
                      onClick={nextStep.onClick}
                      data-testid="stage-next"
                    >
                      {nextStep.label}
                    </Button>
                  )}
                </div>
                <div className="flex gap-3 pb-4">
                  <button
                    type="button"
                    aria-pressed={broadcast.muted}
                    aria-label={t(broadcast.muted ? "publish.unmuteMic" : "publish.muteMic")}
                    disabled={!broadcast.media}
                    onClick={() => broadcast.setMuted(!broadcast.muted)}
                    className={cn(
                      "grid size-14 shrink-0 place-items-center rounded-full disabled:opacity-40",
                      broadcast.muted
                        ? "bg-white text-black"
                        : "border border-white/25 bg-black/55 text-white",
                    )}
                  >
                    {broadcast.muted ? <MicOff className="size-6" /> : <Mic className="size-6" />}
                  </button>
                  <Button
                    size="lg"
                    variant={
                      view.action === "end"
                        ? "danger"
                        : view.action === "results"
                          ? "secondary"
                          : "primary"
                    }
                    className="min-w-0 flex-1 px-4"
                    loading={busy}
                    // While it is busy it takes no press by itself, and keeps the focus.
                    disabled={!ready && !busy}
                    icon={<ActionIcon action={view.action} />}
                    onClick={press}
                    data-testid="stage-action"
                  >
                    {view.action === "goLive" ? (
                      <span className="flex min-w-0 flex-col text-start leading-tight">
                        <span>{t("stage.goLive")}</span>{" "}
                        <span className="truncate text-xs">
                          {t("stage.goLiveTo", { audience: audienceName })}
                        </span>
                      </span>
                    ) : (
                      t(STAGE_ACTION_KEYS[view.action])
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </section>
          {below && <div className="mx-auto max-w-3xl p-4 pb-10">{below}</div>}
        </Scroller>
        {side}
      </div>

      <AudienceDialog
        open={open === "audience"}
        onOpenChange={(next) => setOpen(next ? "audience" : null)}
        stream={stream}
        form={form}
        onDone={save}
      />
      <StageSettings
        open={open === "settings"}
        onOpenChange={(next) => setOpen(next ? "settings" : null)}
        stream={stream}
        form={form}
        chat={chat}
        zone={zone}
        broadcast={broadcast}
        channels={stream ? undefined : fresh.channels}
        onDone={save}
      />
      <Dialog
        open={open === "encoder" && stream !== undefined}
        onOpenChange={(next) => setOpen(next ? "encoder" : null)}
        title={t("stage.encoder")}
      >
        <IngestPanel streamId={streamId} />
      </Dialog>
      <ConfirmDialog
        open={open === "end"}
        onOpenChange={(next) => setOpen(next ? "end" : null)}
        title={t(onAir ? "control.endTitle" : "control.cancelTitle")}
        description={t(
          onAir
            ? stream?.autoArchive
              ? "control.endBodyArchive"
              : "control.endBody"
            : "control.cancelBody",
        )}
        confirmLabel={t(onAir ? "control.end" : "control.cancel")}
        danger
        send={() => end.mutateAsync()}
      />
      <ConfirmDialog
        open={open === "delete"}
        onOpenChange={(next) => setOpen(next ? "delete" : null)}
        title={t("control.deleteTitle")}
        description={t("control.deleteBody")}
        confirmLabel={t("control.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
      {stream && onAir && (
        <RaidDialog
          stream={stream}
          open={open === "raid"}
          onOpenChange={(next) => setOpen(next ? "raid" : null)}
        />
      )}
      {share.sheets}
      {guard.question}
    </>
  );
}

function ActionIcon({ action }: { action: ReturnType<typeof stageView>["action"] }) {
  if (action === "end") return <Square className="size-5 fill-current" />;
  if (action === "results") return <BarChart3 className="size-5" />;
  if (action === "resume") return <RefreshCw className="size-5" />;
  return <Radio className="size-5" />;
}

/**
 * What fills the stage: this device's picture, what software sends, or why there is none yet.
 * It lies behind the controls and never moves them.
 */
function Picture({
  stream,
  source,
  broadcast,
  ended,
  onShowKey,
  preparing,
  onSessionLost,
}: {
  stream: live.Stream | undefined;
  source: StageSource;
  broadcast: Broadcast;
  ended: boolean;
  onShowKey(): void;
  preparing: boolean;
  onSessionLost(): void;
}) {
  const { t } = useTranslation("live");
  const { t: media } = useTranslation("media");
  const summary = stream?.summary;
  const recorded = stream && archiveState(stream);
  /**
   * Between the controls at the top and those at the foot; what is taller scrolls. In the middle of
   * that room, each `what` stands for itself: it takes the place of the last, which does not grow
   * into it.
   */
  const middle = (what: string, children: ReactNode) => (
    <div key={what} className="absolute inset-x-0 top-40 bottom-72 flex flex-col overflow-y-auto">
      <div className="m-auto flex w-full max-w-sm flex-col items-center gap-3 px-6 py-2 text-center">
        {children}
      </div>
    </div>
  );
  if (ended)
    return middle(
      "ended",
      <>
        <span className="text-5xl">🎬</span>
        {/* Its line stays when there is nothing left to say, so that the picture does not move. */}
        <p
          className={cn("min-h-5 text-sm font-bold", recorded === "failed" && "on-media text-sun")}
          role={recorded === "failed" ? "alert" : undefined}
        >
          {recorded && recorded !== "ready" && recorded !== "none" && t(ARCHIVE_NOTES[recorded])}
        </p>
      </>,
    );
  if (source === "encoder") {
    // The streamer's own monitor: what viewers get, silent so it does not echo.
    if (stream?.playback && stream.studio?.encoderConnected)
      return (
        <div className="absolute inset-x-0 top-40 bottom-72 grid place-items-center">
          <LivePlayer
            playback={stream.playback}
            startedAtMs={summary?.startedAt ? toMillis(summary.startedAt) : Date.now()}
            lowLatency
            muted
            title={summary?.title}
            poster={imageUrl(summary?.thumbnail, 640)}
            onSessionLost={onSessionLost}
            className="max-h-full"
          />
        </div>
      );
    return middle(
      "encoder",
      <>
        {!canPublish() && <p className="text-sm font-bold">{t("publish.unsupported")}</p>}
        <p className="text-sm font-bold">{t("stage.encoderLead")}</p>
        <Button
          variant="secondary"
          icon={<KeyRound className="size-4" />}
          loading={preparing}
          onClick={onShowKey}
        >
          {t("ingest.open")}
        </Button>
      </>,
    );
  }
  if (broadcast.media)
    return (
      <LiveVideo
        stream={broadcast.media}
        mirror={source === "camera"}
        className="absolute inset-0 size-full object-contain"
        testId="publish-preview"
      />
    );
  if (source === "camera" && broadcast.access !== "granted" && broadcast.access !== "checking")
    return middle(
      broadcast.access,
      <PermissionNote
        kind="camera"
        state={broadcast.access === "missing" ? "unsupported" : broadcast.access}
        onAllowed={broadcast.allow}
        {...studioCameraQuestion(t, canCaptureScreen())}
        extra={media("camera.explain.microphone")}
        className="p-0 [&_p]:text-white"
      />,
    );
  const waiting = source === "camera" || broadcast.asked;
  return middle(
    waiting ? "waiting" : "screen",
    <>
      {broadcast.problem ? <VideoOff className="size-8" /> : null}
      <p className="text-sm font-bold">
        {broadcast.problem
          ? t(`publish.${broadcast.problem}`)
          : waiting
            ? t("publish.opening")
            : null}
      </p>
      {(broadcast.problem || !waiting) && (
        <Button
          variant="secondary"
          icon={
            source === "screen" ? (
              <MonitorUp className="size-4" />
            ) : (
              <RefreshCw className="size-4" />
            )
          }
          onClick={broadcast.ask}
        >
          {t(source === "screen" ? "publish.chooseScreen" : "stage.retry")}
        </Button>
      )}
    </>,
  );
}
