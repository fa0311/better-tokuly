import { useQueryClient } from "@tanstack/react-query";
import { common, errorReason, live, type video } from "@tokuly/api";
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import {
  carryStreamEdits,
  defaultChatSettings,
  refreshStream,
  STREAM_CATEGORIES,
  STREAM_VISIBILITIES,
  type StreamForm,
  storeStream,
  streamChanges,
  streamForm,
  streamToCreate,
} from "@tokuly/core/live";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { offeredVisibilities } from "@tokuly/core/video";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SelectField, type SelectOption, SwitchRow } from "#/components/form-rows";
import { useLeaveGuard } from "#/components/leave-guard";
import { EmptyState, LoadFailed, Page, Row, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { CircleField, LockedNote } from "#/features/video/audience";
import { useMyChannels } from "#/features/video/studio/data";
import { errorMessage } from "#/lib/errors";
import { ChatSettingsFields } from "../chat-settings";
import { useStream } from "../data";
import { thumbnailOf } from "../parts";
import { NoChannel } from "./parts";
import { StreamThumbnail } from "./stream-thumbnail";

const { StreamStatus } = live;

/** `/studio/live/new`: set up a stream to start now or at a planned time; then its control room. */
export function NewStreamScreen() {
  const channels = useMyChannels();
  const { refetch } = channels;
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );
  if (channels.isPending) return <Spinner />;
  if (channels.isLoadingError)
    return (
      <Page>
        <LoadFailed error={channels.error} namespace="live" retry={() => void refetch()} />
      </Page>
    );
  if (!channels.data?.channels.length)
    return (
      <Page>
        <NoChannel />
      </Page>
    );
  return <StreamFormScreen channels={channels.data.channels} />;
}

/** `/studio/live/<id>/edit`: change a stream of the person. */
export function EditStreamScreen({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const query = useStream(streamId);
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return (
      <Page>
        <LoadFailed
          testID="stream-edit-error"
          error={query.error}
          namespace="live"
          retry={() => void query.refetch()}
        />
      </Page>
    );
  if (!query.data?.viewer?.isOwner)
    return (
      <Page>
        <EmptyState emoji="🎛️" title={t("studio.notYours")} />
      </Page>
    );
  return <StreamFormScreen key={query.data.summary?.id} stream={query.data} />;
}

/**
 * Everything a stream is set up with: what it is called and about, who may watch, when it starts,
 * how it is delivered and, for a new one, how its chat behaves.
 */
function StreamFormScreen({
  stream: given,
  channels = [],
}: {
  stream?: live.Stream;
  /** For a new stream: the channels it can be made on, the account's default one first. */
  channels?: video.Channel[];
}) {
  const { t } = useTranslation(["live", "shorts", "video"]);
  const queryClient = useQueryClient();
  const me = useMe();
  const zone = me?.timeZone || DEFAULT_TIME_ZONE;
  // Under 16 a stream is for followers at most: nothing open to everyone is offered.
  const limited = me?.publicPostingLimited ?? false;
  /** The stream this form made. More was typed while it was on its way: from here on it edits it. */
  const [created, setCreated] = useState<live.Stream>();
  const stream = given ?? created;
  const [form, setForm] = useState(() => streamForm(stream, zone, { limited }));
  // What the server last said: a save sends only what differs from it. The stream read again
  // while the form is open moves it, and with it what was not touched here.
  const [before, setBefore] = useState(form);
  const [seen, setSeen] = useState(stream);
  if (seen !== stream) {
    const now = streamForm(stream, zone, { limited });
    setSeen(stream);
    setBefore(now);
    setForm(carryStreamEdits(before, form, now));
  }
  const set = (patch: Partial<StreamForm>) => setForm((now) => ({ ...now, ...patch }));
  const [channelId, setChannelId] = useState(channels[0]?.summary?.id ?? "");
  /** The picture chosen here, shown while the form holds a choice. */
  const [chosen, setChosen] = useState<string>();
  const picture =
    form.thumbnailAssetId === undefined
      ? stream?.summary && thumbnailOf(stream.summary, 640)
      : chosen;
  const [chat, setChat] = useState(defaultChatSettings);
  const [chatBefore, setChatBefore] = useState(chat);
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  /** The stream as it was saved: the page is left, unless more was changed meanwhile. */
  const [saved, setSaved] = useState<live.StreamSummary>();

  const editing = stream !== undefined;
  const status = stream?.summary?.status ?? StreamStatus.UPCOMING;
  const started = status !== StreamStatus.UPCOMING;
  const ended = status === StreamStatus.ENDED;
  // Gifts are for streamers of 18 and over: a younger one sees why viewers cannot send any.
  const giftsAgeRestricted = stream
    ? Boolean(stream.studio?.giftsAgeRestricted)
    : Boolean(me?.minor);
  const changes = streamChanges(before, form, status, zone);
  const changed = Object.keys(changes).length > 0;
  const chatChanged = chat !== chatBefore;
  const dirty = changed || chatChanged;
  const unsaved = dirty || uploading;
  // A new audience of a circle needs the circle.
  const circleMissing =
    (editing ? changes.visibility : form.visibility) === common.Visibility.CIRCLE && !form.circleId;

  useLeaveGuard(
    unsaved,
    (leave) =>
      void confirm({
        title: t("common:unsaved.title"),
        confirmLabel: t("common:unsaved.leave"),
        cancelLabel: t("common:unsaved.keep"),
        danger: true,
        onConfirm: leave,
      }),
  );
  // Left in an effect: the guard above has to be off by then.
  useEffect(() => {
    if (!saved) return;
    // Changed while the save was on its way: that is still to be saved.
    if (unsaved) setSaved(undefined);
    else if (given && router.canGoBack()) router.back();
    else router.replace(`/studio/live/${saved.shortId}` as never);
  }, [saved, given, unsaved]);

  const save = async () => {
    setBusy(true);
    try {
      const answer = await asAccount(async (account): Promise<{ stream?: live.Stream }> => {
        const client = account.api.service(live.LiveStreamService);
        if (!editing)
          return client.createStream({ ...streamToCreate(form, zone), channelId, chat });
        const streamId = stream.summary?.id ?? "";
        const next = changed
          ? (await client.updateStream({ ...changes, streamId })).stream
          : stream;
        if (chatChanged)
          await account.api.service(live.LiveChatService).updateChatSettings({ streamId, chat });
        return { stream: next };
      });
      if (!answer?.stream?.summary) return;
      storeStream(queryClient, answer.stream);
      const now = streamForm(answer.stream, zone, { limited });
      if (!given) {
        setCreated(answer.stream);
        setSeen(answer.stream);
      }
      setBefore(now);
      setChatBefore(chat);
      setForm((current) => carryStreamEdits(form, current, now));
      toast.success(t(editing ? "form.saved" : "form.created"));
      setSaved(answer.stream.summary);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "live" }));
      // It went on air unseen: read again, the form lets go of the start and the rest can be saved.
      if (stream?.summary && errorReason(error) === "STREAM_ALREADY_STARTED")
        refreshStream(queryClient, stream.summary.id);
    } finally {
      setBusy(false);
    }
  };

  const visibilities: SelectOption<string>[] = offeredVisibilities(
    STREAM_VISIBILITIES,
    (entry) => entry.value,
    limited,
    form.visibility,
  ).map((entry) => ({
    value: String(entry.value),
    label: t(`visibility.${entry.key}`),
    hint: t(`visibility.${entry.key}Hint`),
  }));
  const start = combine(form.date, form.time, zone) ?? new Date();

  return (
    <Page testID="stream-form">
      {channels.length > 1 && !created && (
        <Section>
          <SelectField
            testID="form-channel"
            label={t("studio.channelPicker")}
            value={channelId}
            options={channels.map((entry) => ({
              value: entry.summary?.id ?? "",
              label: entry.summary?.name ?? "",
              hint: `@${entry.summary?.handle ?? ""}`,
            }))}
            onChange={setChannelId}
          />
        </Section>
      )}
      <Section title={t("form.about")}>
        <View className="gap-4 p-4">
          <TextField
            testID="form-title"
            label={t("form.title")}
            value={form.title}
            maxLength={100}
            placeholder={t("form.titlePlaceholder")}
            onChangeText={(title) => set({ title })}
          />
          <TextField
            testID="form-description"
            label={t("form.description")}
            value={form.description}
            maxLength={5000}
            multiline
            onChangeText={(description) => set({ description })}
          />
          {!ended && (
            <>
              <TextField
                testID="form-tags"
                label={t("form.tags")}
                hint={t("form.tagsHint")}
                value={form.tags}
                autoCapitalize="none"
                onChangeText={(tags) => set({ tags })}
              />
              <TextField
                testID="form-game"
                label={t("form.game")}
                value={form.game}
                maxLength={100}
                placeholder={t("form.gamePlaceholder")}
                onChangeText={(game) => set({ game })}
              />
              <StreamThumbnail
                picture={picture}
                onBusy={setUploading}
                onChange={(thumbnailAssetId, next) => {
                  set({ thumbnailAssetId });
                  setChosen(next);
                }}
              />
            </>
          )}
        </View>
        {!ended && (
          <SelectField
            testID="form-category"
            label={t("form.category")}
            value={String(form.category)}
            options={[
              { value: "0", label: t("form.noCategory") },
              ...STREAM_CATEGORIES.map((entry) => ({
                value: String(entry.value),
                label: `${entry.emoji} ${t(`category.${entry.key}`)}`,
              })),
            ]}
            onChange={(value) => set({ category: Number(value) as video.VideoCategory })}
          />
        )}
      </Section>
      <Section title={t("form.audience")} lead={t("form.audienceLead")}>
        <SelectField
          testID="form-visibility"
          label={t("form.visibility")}
          value={String(form.visibility)}
          options={visibilities}
          onChange={(value) => set({ visibility: Number(value) as common.Visibility })}
        />
        {form.visibility === common.Visibility.CIRCLE && (
          <CircleField value={form.circleId} onChange={(circleId) => set({ circleId })} />
        )}
        <LockedNote text={t("visibility.lockedNote")} />
      </Section>
      {!started && (
        <Section title={t("form.schedule")} lead={t("form.scheduleLead")}>
          <SwitchRow
            testID="form-scheduled"
            label={t("form.scheduled")}
            hint={t("form.scheduledHint")}
            value={form.scheduled}
            onChange={(scheduled) => set({ scheduled })}
          />
          {form.scheduled && (
            <>
              <Row
                testID="form-date"
                label={t("form.date")}
                hint={form.date}
                onPress={() => setPicking("date")}
              />
              <Row
                testID="form-time"
                label={t("form.time")}
                hint={form.time}
                onPress={() => setPicking("time")}
              />
              <Text className="px-4 py-2 text-xs text-ink-soft">
                {t("form.timeZoneHint", { zone })}
              </Text>
            </>
          )}
          <SwitchRow
            testID="form-auto-start"
            label={t("form.autoStart")}
            hint={t("form.autoStartHint")}
            value={form.autoStart}
            onChange={(autoStart) => set({ autoStart })}
          />
        </Section>
      )}
      {!ended && (
        <Section title={t("form.delivery")}>
          <SwitchRow
            testID="form-low-latency"
            label={t("form.lowLatency")}
            hint={t("form.lowLatencyHint")}
            value={form.lowLatency}
            onChange={(lowLatency) => set({ lowLatency })}
          />
          <SwitchRow
            testID="form-dvr"
            label={t("form.dvr")}
            hint={t("form.dvrHint")}
            value={form.dvrEnabled}
            onChange={(dvrEnabled) => set({ dvrEnabled })}
          />
          <SwitchRow
            testID="form-archive"
            label={t("form.autoArchive")}
            hint={t("form.autoArchiveHint")}
            value={form.autoArchive}
            onChange={(autoArchive) => set({ autoArchive })}
          />
          <SwitchRow
            testID="form-gifts"
            label={t("form.gifts")}
            hint={t(giftsAgeRestricted ? "gift.ageRestricted" : "form.giftsHint")}
            value={form.giftsEnabled}
            onChange={(giftsEnabled) => set({ giftsEnabled })}
          />
        </Section>
      )}
      {!given && (
        <Section title={t("chatSettings.title")} lead={t("form.chatLead")}>
          <ChatSettingsFields value={chat} onChange={setChat} />
        </Section>
      )}
      <Button
        testID={editing ? "form-save" : "form-create"}
        loading={busy}
        disabled={!form.title.trim() || circleMissing || uploading || busy || (editing && !dirty)}
        onPress={() => void save()}
      >
        {t(editing ? "form.save" : form.scheduled ? "form.createScheduled" : "form.create")}
      </Button>
      <PickerSheet
        testID="stream"
        visible={picking !== null}
        title={t(picking === "time" ? "form.time" : "form.date")}
        value={start}
        zone={zone}
        mode={picking === "time" ? "time" : "date"}
        minimumDate={new Date()}
        maximumDate={new Date(Date.now() + 365 * 86_400_000)}
        confirmLabel={t("common:actions.ok")}
        onSelect={(picked) =>
          set(picking === "time" ? { time: timeOf(picked, zone) } : { date: ymd(picked, zone) })
        }
        onClose={() => setPicking(null)}
      />
    </Page>
  );
}
