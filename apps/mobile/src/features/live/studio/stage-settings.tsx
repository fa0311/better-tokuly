import { common, live, type video } from "@tokuly/api";
import {
  editedForm,
  editStage,
  STREAM_CATEGORIES,
  STREAM_VISIBILITIES,
  type StageEdits,
  type StreamForm,
} from "@tokuly/core/live";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { offeredVisibilities } from "@tokuly/core/video";
import { Check } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { Row } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { Sheet } from "#/components/sheet";
import { UnsentChoices } from "#/components/sheet-text";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { CircleField, LockedNote } from "#/features/video/audience";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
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
  const [busy, setBusy] = useState(false);
  const [was, setWas] = useState(visible);
  if (was !== visible) {
    setWas(visible);
    // Emptied as it opens, so that it does not change while it slides away.
    if (visible) setEdits({});
  }
  return {
    edits,
    changed: Object.keys(edits).length > 0,
    draft: editedForm(form, edits),
    set: (patch: StageEdits) => setEdits((current) => editStage(form, current, patch)),
    busy,
    done: async () => {
      setBusy(true);
      try {
        await onDone(edits);
        onClose();
      } catch (error) {
        toast.error(errorMessage(error, { namespace: "live" }));
      } finally {
        setBusy(false);
      }
    },
  };
}

function SheetTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <View className="gap-1 px-4 pb-3">
      <Text accessibilityRole="header" className="text-xl font-black text-ink">
        {title}
      </Text>
      {lead && <Text className="text-sm text-ink-soft">{lead}</Text>}
    </View>
  );
}

/** Who may watch: every choice with what it means, and the circle where one is needed. */
export function AudienceSheet({ limited, ...props }: StageSheetProps & { limited: boolean }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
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
      <SheetTitle title={t("form.visibility")} lead={t("form.audienceLead")} />
      <ScrollView className="shrink">
        {/* Under 16 nothing open to everyone is offered (what a stream has stays). */}
        {offeredVisibilities(
          STREAM_VISIBILITIES,
          (entry) => entry.value,
          limited,
          props.form.visibility,
        ).map(({ value, key }) => {
          const selected = draft.visibility === value;
          return (
            <Pressable
              key={key}
              testID={`audience-${value}`}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => set({ visibility: value })}
              className={`min-h-14 flex-row items-center gap-3 rounded-2xl px-4 py-2 ${selected ? "bg-brand-soft" : "active:bg-surface-2"}`}
            >
              <View className="flex-1">
                <Text className="text-base font-black text-ink">{t(`visibility.${key}`)}</Text>
                <Text className="text-xs text-ink-soft">{t(`visibility.${key}Hint`)}</Text>
              </View>
              <View className={selected ? "" : "opacity-0"}>
                <Check size={20} color={colors.brand} />
              </View>
            </Pressable>
          );
        })}
        {circle && (
          <CircleField value={draft.circleId} onChange={(circleId) => set({ circleId })} />
        )}
        <LockedNote text={t("visibility.lockedNote")} />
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
        <Text accessibilityRole="header" className="text-base font-black text-ink">
          {title}
        </Text>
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
  giftsAgeRestricted,
  zone,
  channels,
  ...props
}: StageSheetProps & {
  chat: live.ChatSettings;
  /** Gifts are for streamers of 18 and over: a younger one sees why viewers cannot send any. */
  giftsAgeRestricted: boolean;
  zone: string;
  /** The choice of channel for a new stream, for someone with several. */
  channels?: ReactNode;
}) {
  const { t } = useTranslation("live");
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
      <ScrollView className="shrink" keyboardShouldPersistTaps="handled">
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
            {!ended && (
              <>
                <TextField
                  testID="form-tags"
                  label={t("form.tags")}
                  hint={t("form.tagsHint")}
                  value={draft.tags}
                  autoCapitalize="none"
                  onChangeText={(tags) => set({ tags })}
                />
                <TextField
                  testID="form-game"
                  label={t("form.game")}
                  value={draft.game}
                  maxLength={100}
                  placeholder={t("form.gamePlaceholder")}
                  onChangeText={(game) => set({ game })}
                />
                <StreamThumbnail
                  picture={picture}
                  onBusy={setUploading}
                  onChange={(assetId, next) => {
                    setPicked({ assetId, picture: next });
                    set({ thumbnailAssetId: assetId });
                  }}
                />
              </>
            )}
          </View>
          {!ended && (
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
                  label={t("form.date")}
                  hint={draft.date}
                  onPress={() => setPicking("date")}
                />
                <Row
                  testID="form-time"
                  label={t("form.time")}
                  hint={draft.time}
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
                hint={t(giftsAgeRestricted ? "gift.ageRestricted" : "form.giftsHint")}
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
      </ScrollView>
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
