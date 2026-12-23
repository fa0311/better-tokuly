import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { common, errorReason, live, media, type video } from "@tokuly/api";
import {
  carryStreamEdits,
  defaultChatSettings,
  type StreamForm as StreamFields,
  streamChanges,
  streamForm,
  streamToCreate,
} from "@tokuly/core/live";
import { offeredVisibilities } from "@tokuly/core/video";
import { ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLeaveGuard } from "#/components/leave-guard";
import { Button } from "#/components/ui/button";
import { TextArea, TextField } from "#/components/ui/field";
import { Page } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { PaneSpinner, Spinner } from "#/components/ui/spinner";
import { SwitchRow } from "#/components/ui/switch";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { useStudioChannel } from "#/features/creator-studio/channel-selection";
import { type MediaRules, useAddMedia } from "#/features/media";
import { CircleField, LockedNote } from "#/features/video/audience";
import { useAccountTimeZone } from "#/lib/account-time";
import { errorMessage } from "#/lib/errors";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { refreshStream, storeStream, streamClient, useStream } from "../api";
import { ChatSettingsFields } from "../chat/chat-settings";
import { CATEGORIES, VISIBILITIES } from "../labels";
import { imageUrl } from "../parts";
import { NoChannel, Section } from "./shared";

/** A stream's thumbnail, shown 16:9. */
const THUMBNAIL: MediaRules = { kinds: ["image"], max: 1, aspect: 16 / 9 };

const { StreamStatus } = live;

/** The stream's own fields, and what only the page needs next to them. */
interface Draft extends StreamFields {
  /** The picture chosen here, shown while the form holds a choice. */
  thumbnailPreview: string | undefined;
  /** For a new stream: the rules its chat starts with. */
  chat: live.ChatSettings;
}

/**
 * Everything a stream is set up with: what it is called and about, who may
 * watch, when it starts, how it is delivered and how its chat behaves. Used
 * for a new stream and for changing one.
 */
function StreamForm({ stream, channelId }: { stream?: live.Stream; channelId: string }) {
  const { t } = useTranslation("live");
  const zone = useAccountTimeZone();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useMe();
  const limited = me?.publicPostingLimited ?? false;
  // What the server last said: a save sends only what differs from it. The stream read again
  // while the form is open moves it, and with it what was not touched here.
  const [before, setBefore] = useState(() => streamForm(stream, zone, { limited }));
  const [draft, setDraft] = useState<Draft>(() => ({
    ...before,
    thumbnailPreview: undefined,
    chat: stream?.chat ?? defaultChatSettings(),
  }));
  const [firstChat] = useState(draft.chat);
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const [seen, setSeen] = useState(stream);
  if (seen !== stream) {
    const now = streamForm(stream, zone, { limited });
    setSeen(stream);
    setBefore(now);
    set(carryStreamEdits(before, draft, now));
  }
  const thumbnail =
    draft.thumbnailAssetId === undefined
      ? imageUrl(stream?.summary?.thumbnail, 320)
      : draft.thumbnailPreview;
  const file = useAddMedia({
    rules: THUMBNAIL,
    onAdd: ([image]) => upload.mutate(image),
    label: t("form.thumbnailChoose"),
  });
  const editing = stream !== undefined;
  const started = editing && stream.summary?.status !== StreamStatus.UPCOMING;
  const ended = stream?.summary?.status === StreamStatus.ENDED;
  // Gifts are for streamers of 18 and over: a younger one sees why viewers cannot send any.
  const giftsAgeRestricted = stream
    ? Boolean(stream.studio?.giftsAgeRestricted)
    : Boolean(me?.minor);

  const upload = useMutation({
    mutationFn: (image: File) => uploadAndProcess(image, { purpose: media.AssetPurpose.THUMBNAIL }),
    onSuccess: (asset, image) =>
      set({ thumbnailAssetId: asset.id, thumbnailPreview: URL.createObjectURL(image) }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });

  const changes = streamChanges(
    before,
    draft,
    stream?.summary?.status ?? StreamStatus.UPCOMING,
    zone,
  );
  const unsaved =
    Object.keys(changes).length > 0 || upload.isPending || (!editing && draft.chat !== firstChat);
  const { question, leave } = useLeaveGuard(unsaved);
  /** The stream as it was saved: the page is left, unless more was changed meanwhile. */
  const [left, setLeft] = useState<live.StreamSummary>();
  useEffect(() => {
    if (!left) return;
    // Changed while the save was on its way: that is still to be saved.
    if (editing && unsaved) setLeft(undefined);
    else
      void leave(() =>
        navigate({ to: "/studio/live/$streamId", params: { streamId: left.shortId } }),
      );
  }, [left, editing, unsaved, navigate, leave]);

  const save = useMutation({
    mutationFn: async (sent: { draft: Draft; changes: typeof changes }) =>
      editing
        ? (
            await streamClient().updateStream({
              ...sent.changes,
              streamId: stream.summary?.id ?? "",
            })
          ).stream
        : (
            await streamClient().createStream({
              ...streamToCreate(sent.draft, zone),
              channelId,
              chat: sent.draft.chat,
            })
          ).stream,
    onSuccess: (saved, sent) => {
      storeStream(queryClient, saved);
      toast.success(t(editing ? "form.saved" : "form.created"));
      if (editing && saved) {
        const now = streamForm(saved, zone, { limited });
        setBefore(now);
        setDraft((current) => ({ ...current, ...carryStreamEdits(sent.draft, current, now) }));
      }
      setLeft(saved?.summary);
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "live" }));
      // It went on air unseen: read again, the form lets go of the start and the rest can be saved.
      if (stream?.summary && errorReason(error) === "STREAM_ALREADY_STARTED")
        refreshStream(queryClient, stream.summary.id);
    },
  });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (draft.title.trim() && !save.isPending) save.mutate({ draft, changes });
      }}
    >
      {question}
      <Section title={t("form.about")}>
        <TextField
          label={t("form.title")}
          value={draft.title}
          maxLength={100}
          required
          placeholder={t("form.titlePlaceholder")}
          onChange={(event) => set({ title: event.target.value })}
        />
        <TextArea
          label={t("form.description")}
          value={draft.description}
          maxLength={5000}
          onChange={(event) => set({ description: event.target.value })}
        />
        {!ended && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label={t("form.category")}
                value={String(draft.category)}
                onChange={(value) => set({ category: Number(value) as video.VideoCategory })}
                options={[
                  { value: "0", label: t("form.noCategory") },
                  ...CATEGORIES.map((category) => ({
                    value: String(category.value),
                    label: `${category.emoji} ${t(`category.${category.key}`)}`,
                  })),
                ]}
              />
              <TextField
                label={t("form.game")}
                value={draft.game}
                maxLength={100}
                placeholder={t("form.gamePlaceholder")}
                onChange={(event) => set({ game: event.target.value })}
              />
            </div>
            <TextField
              label={t("form.tags")}
              hint={t("form.tagsHint")}
              value={draft.tags}
              onChange={(event) => set({ tags: event.target.value })}
            />
            <div className="flex flex-col gap-1.5">
              <span className="px-1 text-sm font-bold text-ink-soft">{t("form.thumbnail")}</span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="relative block aspect-video w-40 overflow-hidden rounded-2xl border-2 border-line bg-surface-3">
                  {thumbnail ? (
                    <img src={thumbnail} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-ink-faint">
                      <ImagePlus className="size-6" />
                    </span>
                  )}
                  {upload.isPending && (
                    <span className="absolute inset-0 grid place-items-center bg-overlay">
                      <Spinner className="size-6 text-white" />
                    </span>
                  )}
                </span>
                {file.node}
                <Button
                  variant="secondary"
                  size="sm"
                  loading={upload.isPending}
                  onClick={file.open}
                >
                  {t("form.thumbnailChoose")}
                </Button>
                {thumbnail && (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Trash2 className="size-4" />}
                    onClick={() => set({ thumbnailAssetId: "", thumbnailPreview: undefined })}
                  >
                    {t("form.thumbnailRemove")}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </Section>

      <Section title={t("form.audience")} lead={t("form.audienceLead")}>
        <SelectField
          label={t("form.visibility")}
          value={String(draft.visibility)}
          onChange={(value) => set({ visibility: Number(value) as common.Visibility })}
          // Under 16 nothing open to everyone is offered (what a stream has stays).
          options={offeredVisibilities(
            VISIBILITIES,
            (option) => option.value,
            limited,
            draft.visibility,
          ).map((option) => ({
            value: String(option.value),
            label: t(`visibility.${option.key}`),
            hint: t(`visibility.${option.key}Hint`),
          }))}
        />
        {draft.visibility === common.Visibility.CIRCLE && (
          <CircleField
            label={t("visibility.circlePick")}
            emptyText={t("visibility.circleNone")}
            missingText={t("visibility.circleMissing")}
            value={draft.circleId}
            onChange={(circleId) => set({ circleId })}
          />
        )}
        <LockedNote text={t("visibility.lockedNote")} />
      </Section>

      {!started && (
        <Section title={t("form.schedule")} lead={t("form.scheduleLead")}>
          <SwitchRow
            label={t("form.scheduled")}
            hint={t("form.scheduledHint")}
            checked={draft.scheduled}
            onChange={(scheduled) => set({ scheduled })}
          />
          {draft.scheduled && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label={t("form.date")}
                type="date"
                value={draft.date}
                required
                onChange={(event) => set({ date: event.target.value })}
              />
              <TextField
                label={t("form.time")}
                type="time"
                value={draft.time}
                required
                hint={t("form.timeZoneHint", { zone })}
                onChange={(event) => set({ time: event.target.value })}
              />
            </div>
          )}
          <SwitchRow
            label={t("form.autoStart")}
            hint={t("form.autoStartHint")}
            checked={draft.autoStart}
            onChange={(autoStart) => set({ autoStart })}
          />
        </Section>
      )}

      {!ended && (
        <Section title={t("form.delivery")}>
          <div className="-mx-3 flex flex-col">
            <SwitchRow
              label={t("form.lowLatency")}
              hint={t("form.lowLatencyHint")}
              checked={draft.lowLatency}
              onChange={(lowLatency) => set({ lowLatency })}
            />
            <SwitchRow
              label={t("form.dvr")}
              hint={t("form.dvrHint")}
              checked={draft.dvrEnabled}
              onChange={(dvrEnabled) => set({ dvrEnabled })}
            />
            <SwitchRow
              label={t("form.autoArchive")}
              hint={t("form.autoArchiveHint")}
              checked={draft.autoArchive}
              onChange={(autoArchive) => set({ autoArchive })}
            />
            <SwitchRow
              label={t("form.gifts")}
              hint={giftsAgeRestricted ? t("gift.ageRestricted") : t("form.giftsHint")}
              checked={draft.giftsEnabled}
              onChange={(giftsEnabled) => set({ giftsEnabled })}
            />
          </div>
        </Section>
      )}

      {!editing && (
        <Section title={t("chatSettings.title")} lead={t("form.chatLead")}>
          <div className="-mx-3">
            <ChatSettingsFields value={draft.chat} onChange={(chat) => set({ chat })} />
          </div>
        </Section>
      )}

      <Button
        type="submit"
        size="lg"
        loading={save.isPending}
        disabled={!draft.title.trim() || upload.isPending}
      >
        {t(editing ? "form.save" : draft.scheduled ? "form.createScheduled" : "form.create")}
      </Button>
    </form>
  );
}

/** `/studio/live/new`: set up a stream to start now or at a planned time. */
export function NewStreamScreen() {
  const { t } = useTranslation("live");
  const { query, channels, channel } = useStudioChannel();
  return (
    <Page title={t("form.newTitle")} back="/studio/live" waitFor={[query]}>
      {query.isPending ? (
        <PaneSpinner />
      ) : !channel?.summary ? (
        <NoChannel resumeCreation />
      ) : (
        <>
          <ChannelPicker className="mb-4" channels={channels} selectedId={channel.summary.id} />
          {/* No key: choosing another channel keeps what was typed. */}
          <StreamForm channelId={channel.summary.id} />
        </>
      )}
    </Page>
  );
}

/** `/studio/live/<id>/edit`: change a stream of the caller. */
export function EditStreamScreen({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const query = useStream(streamId);
  const stream = query.data;
  return (
    <Page title={t("form.editTitle")} back={`/studio/live/${streamId}`} waitFor={[query]}>
      {query.isPending ? (
        <PaneSpinner />
      ) : stream?.viewer?.isOwner ? (
        <StreamForm
          key={stream.summary?.id}
          stream={stream}
          channelId={stream.summary?.channel?.id ?? ""}
        />
      ) : (
        <p className="py-10 text-center font-bold text-ink-soft">{t("studio.notYours")}</p>
      )}
    </Page>
  );
}
