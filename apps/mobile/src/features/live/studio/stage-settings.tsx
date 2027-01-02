import { useMutation } from "@tanstack/react-query";
import { common, live, type video } from "@tokuly/api";
import { PUBLISHED_FOR } from "@tokuly/core/audience";
import { formatClock } from "@tokuly/core/format";
import {
  editedForm,
  editStage,
  STREAM_CATEGORIES,
  type StageEdits,
  type StreamForm,
  settledEdits,
} from "@tokuly/core/live";
import { combine, formatDay, timeOf, ymd } from "@tokuly/core/plans";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AudienceField } from "#/components/audience-field";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { Row } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { FormScrollView } from "#/components/reveal";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { UnsentChoices } from "#/components/sheet-text";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { ChatSettingsFields } from "../chat-settings";
import { thumbnailOf } from "../parts";
import { StreamThumbnail } from "./stream-thumbnail";

const { StreamStatus } = live;

interface StageSheetProps {
  visible: boolean;
  onClose(): void;
  /** The stream, once there is one: then a change is saved to it, with a press. */
  stream: live.Stream | undefined;
  /** What the stream has (or a new one starts with), with what is unsaved on the screen. */
  form: StreamForm;
  /** Takes the changes; on a stream that exists, once they are saved. */
  onDone(edits: StageEdits): Promise<void>;
}

/** Changes made in a sheet count once its button is pressed; closed over them, it asks. */
function useSheetEdits({ visible, onClose, form, onDone }: Omit<StageSheetProps, "stream">) {
  const [edits, setEdits] = useState<StageEdits>({});
  const [was, setWas] = useState(visible);
  if (was !== visible) {
    setWas(visible);
    // Emptied as it opens, so that it does not change while it slides away.
    if (visible) setEdits({});
  }
  const done = useMutation({
    mutationFn: (sent: StageEdits) => onDone(sent),
    // `edits` are those of now: what was changed while it was being saved stays, for another save.
    onSuccess: (_, sent) => {
      const left = settledEdits(edits, sent);
      if (Object.keys(left).length === 0) onClose();
      else setEdits(left);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  return {
    edits,
    changed: Object.keys(edits).length > 0,
    draft: editedForm(form, edits),
    set: (patch: StageEdits) => setEdits((current) => editStage(form, current, patch)),
    busy: done.isPending,
    done: () => done.mutate(edits),
  };
}

function SheetTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <View className="gap-1 px-4 pb-3">
      <Heading level={1}>{title}</Heading>
      {lead && <Text className="text-sm text-ink-soft">{lead}</Text>}
    </View>
  );
}

/** Who may watch: every choice with what it means, and the circle where one is needed. */
export function AudienceSheet(props: StageSheetProps) {
  const { t } = useTranslation("live");
  const { changed, draft, set, busy, done } = useSheetEdits(props);
  const circle = draft.visibility === common.Visibility.CIRCLE;
  return (
    <Sheet
      testID="audience-sheet"
      visible={props.visible}
      onClose={props.onClose}
      dismissible={!busy}
    >
      <UnsentChoices changed={changed} />
      <SheetTitle title={t("audience:title")} lead={t("form.audienceLead")} />
      <ScrollView className="shrink">
        <AudienceField
          testID="audience"
          open
          offer={PUBLISHED_FOR}
          value={draft.visibility}
          onChange={(visibility) => set({ visibility })}
          circle={{ id: draft.circleId, onChange: (circleId) => set({ circleId }) }}
          locks
        />
      </ScrollView>
      <View className="px-3 pt-3">
        <Button
          testID="audience-done"
          block
          loading={busy}
          disabled={!changed || (circle && !draft.circleId)}
          onPress={() => void done()}
        >
          {t(props.stream ? "form.save" : "stage.choose")}
        </Button>
      </View>
    </Sheet>
  );
}

/** A named part of the settings. */
function Group({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <View className="pb-5">
      <View className="px-4 pb-1">
        <Heading level={3}>{title}</Heading>
        {lead && <Text className="text-xs text-ink-soft">{lead}</Text>}
      </View>
      {children}
    </View>
  );
}

/**
 * Everything a stream is set up with besides its title and audience: what it is about, when it
 * starts, how it is delivered and how its chat behaves.
 */
export function StageSettings({
  chat,
  zone,
  channels,
  ...props
}: StageSheetProps & {
  chat: live.ChatSettings;
  zone: string;
  /** The choice of channel for a new stream, for someone with several. */
  channels?: ReactNode;
}) {
  const { t, i18n } = useTranslation("live");
  const { edits, changed, draft, set, busy, done } = useSheetEdits(props);
  const status = props.stream?.summary?.status ?? StreamStatus.UPCOMING;
  const ended = status === StreamStatus.ENDED;
  const [picked, setPicked] = useState<{ assetId: string; picture: string | undefined }>();
  const picture =
    draft.thumbnailAssetId === undefined
      ? props.stream?.summary && thumbnailOf(props.stream.summary, 640)
      : draft.thumbnailAssetId === picked?.assetId
        ? picked?.picture
        : undefined;
  const [uploading, setUploading] = useState(false);
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  return (
    <Sheet
      testID="stage-settings"
      visible={props.visible}
      onClose={props.onClose}
      dismissible={!busy && !uploading}
    >
      <UnsentChoices changed={changed} />
      <SheetTitle title={t("stage.settings")} lead={ended ? undefined : t("stage.settingsLead")} />
      <FormScrollView>
        {channels}
        <Group title={t("form.about")}>
          <View className="gap-4 p-4">
            <TextField
              testID="form-description"
              label={t("form.description")}
              value={draft.description}
              maxLength={5000}
              multiline
              onChangeText={(description) => set({ description })}
            />
            <AdultsOnlySwitch
              value={draft.adultsOnly}
              onChange={(adultsOnly) => set({ adultsOnly })}
            />
          </View>
          {!ended && (
            <>
              <SelectField
                testID="form-category"
                label={t("form.category")}
                value={String(draft.category)}
                options={[
                  { value: "0", label: t("form.noCategory") },
                  ...STREAM_CATEGORIES.map((entry) => ({
                    value: String(entry.value),
                    label: `${entry.emoji} ${t(`category.${entry.key}`)}`,
                  })),
                ]}
                onChange={(value) => set({ category: Number(value) as video.VideoCategory })}
              />
              <View className="gap-4 p-4">
                <TextField
                  testID="form-game"
                  label={t("form.game")}
                  value={draft.game}
                  maxLength={100}
                  placeholder={t("form.gamePlaceholder")}
                  onChangeText={(game) => set({ game })}
                />
                <TextField
                  kind="verbatim"
                  testID="form-tags"
                  label={t("form.tags")}
                  hint={t("form.tagsHint")}
                  value={draft.tags}
                  onChangeText={(tags) => set({ tags })}
                />
                <StreamThumbnail
                  picture={picture}
                  onBusy={setUploading}
                  onChange={(assetId, next) => {
                    setPicked({ assetId, picture: next });
                    set({ thumbnailAssetId: assetId });
                  }}
                />
              </View>
            </>
          )}
        </Group>
        {status === StreamStatus.UPCOMING && (
          <Group title={t("form.schedule")} lead={t("form.scheduleLead")}>
            <SwitchRow
              testID="form-scheduled"
              label={t("form.scheduled")}
              hint={t("form.scheduledHint")}
              value={draft.scheduled}
              onChange={(scheduled) => set({ scheduled })}
            />
            {draft.scheduled && (
              <>
                <Row
                  testID="form-date"
                  title={t("form.date")}
                  note={formatDay(draft.date, i18n.language, ymd(new Date(), zone))}
                  onPress={() => setPicking("date")}
                />
                <Row
                  testID="form-time"
                  title={t("form.time")}
                  note={formatClock(i18n.language, draft.time)}
                  onPress={() => setPicking("time")}
                />
                <Text className="px-4 py-2 text-xs text-ink-soft">
                  {t("form.timeZoneHint", { zone })}
                </Text>
              </>
            )}
            <SwitchRow
              testID="form-auto-start"
              label={t("stage.autoStart")}
              hint={t("stage.autoStartHint")}
              value={draft.autoStart}
              onChange={(autoStart) => set({ autoStart })}
            />
          </Group>
        )}
        {!ended && (
          <>
            <Group title={t("form.delivery")}>
              <SwitchRow
                testID="form-low-latency"
                label={t("form.lowLatency")}
                hint={t("form.lowLatencyHint")}
                value={draft.lowLatency}
                onChange={(lowLatency) => set({ lowLatency })}
              />
              <SwitchRow
                testID="form-dvr"
                label={t("form.dvr")}
                hint={t("form.dvrHint")}
                value={draft.dvrEnabled}
                onChange={(dvrEnabled) => set({ dvrEnabled })}
              />
              <SwitchRow
                testID="form-archive"
                label={t("form.autoArchive")}
                hint={t("form.autoArchiveHint")}
                value={draft.autoArchive}
                onChange={(autoArchive) => set({ autoArchive })}
              />
              <SwitchRow
                testID="form-gifts"
                label={t("form.gifts")}
                hint={t("form.giftsHint")}
                value={draft.giftsEnabled}
                onChange={(giftsEnabled) => set({ giftsEnabled })}
              />
            </Group>
            <Group title={t("chatSettings.title")}>
              <ChatSettingsFields
                value={edits.chat ?? chat}
                onChange={(next) => set({ chat: next })}
              />
            </Group>
          </>
        )}
      </FormScrollView>
      <View className="px-3 pt-3">
        <Button
          testID="settings-done"
          block
          loading={busy}
          disabled={uploading || (props.stream !== undefined && !changed)}
          onPress={() => void done()}
        >
          {t(props.stream ? "form.save" : "stage.choose")}
        </Button>
      </View>
      <PickerSheet
        testID="stream"
        visible={picking !== null}
        title={t(picking === "time" ? "form.time" : "form.date")}
        value={combine(draft.date, draft.time, zone) ?? new Date()}
        zone={zone}
        mode={picking === "time" ? "time" : "date"}
        minimumDate={new Date()}
        maximumDate={new Date(Date.now() + 365 * 86_400_000)}
        confirmLabel={t("common:actions.ok")}
        onSelect={(date) =>
          set(picking === "time" ? { time: timeOf(date, zone) } : { date: ymd(date, zone) })
        }
        onClose={() => setPicking(null)}
      />
    </Sheet>
  );
}
