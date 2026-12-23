import { useMutation } from "@tanstack/react-query";
import { common, live, media, type video } from "@tokuly/api";
import { editedForm, editStage, type StageEdits, type StreamForm } from "@tokuly/core/live";
import { offeredVisibilities } from "@tokuly/core/video";
import { deviceOptions } from "@tokuly/webrtc";
import { Check, ImagePlus, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { TextArea, TextField } from "#/components/ui/field";
import { SelectField } from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { SwitchRow } from "#/components/ui/switch";
import { type MediaRules, useAddMedia } from "#/features/media";
import { CircleField, LockedNote } from "#/features/video/audience";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { ChatSettingsFields } from "../chat/chat-settings";
import { CATEGORIES, VISIBILITIES } from "../labels";
import { imageUrl } from "../parts";
import type { Broadcast } from "./use-broadcast";

const { StreamStatus } = live;

/** A stream's thumbnail, shown 16:9. */
const THUMBNAIL: MediaRules = { kinds: ["image"], max: 1, aspect: 16 / 9 };

interface StageDialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** The stream, once there is one: then a change is saved to it, with a press. */
  stream: live.Stream | undefined;
  /** What the stream has (or a new one starts with), with what is unsaved on the screen. */
  form: StreamForm;
  /** Takes the changes; on a stream that exists, once they are saved. */
  onDone(edits: StageEdits): Promise<void>;
}

/**
 * Changes made in a dialog count once its button is pressed: until then the screen says what
 * holds. Closed another way over changes, it asks.
 */
function useDialogEdits({ open, onOpenChange, form, onDone }: Omit<StageDialogProps, "stream">) {
  const { t } = useTranslation("common");
  const [edits, setEdits] = useState<StageEdits>({});
  const [asking, setAsking] = useState(false);
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    // Emptied as it opens, so that it does not change while it slides away.
    if (open) setEdits({});
  }
  const done = useMutation({
    mutationFn: () => onDone(edits),
    onSuccess: () => onOpenChange(false),
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  return {
    edits,
    draft: editedForm(form, edits),
    set: (patch: StageEdits) => setEdits((current) => editStage(form, current, patch)),
    done,
    close: (next: boolean) => {
      if (next) return onOpenChange(true);
      if (Object.keys(edits).length > 0) setAsking(true);
      else onOpenChange(false);
    },
    question: (
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t("unsaved.title")}
        confirmLabel={t("unsaved.leave")}
        cancelLabel={t("unsaved.keep")}
        danger
        onConfirm={() => {
          setAsking(false);
          onOpenChange(false);
        }}
      />
    ),
  };
}

/** Who may watch: every choice with what it means, and the circle where one is needed. */
export function AudienceDialog({ limited, ...props }: StageDialogProps & { limited: boolean }) {
  const { t } = useTranslation("live");
  const { edits, draft, set, done, close, question } = useDialogEdits(props);
  const circle = draft.visibility === common.Visibility.CIRCLE;
  return (
    <>
      <Dialog
        open={props.open}
        onOpenChange={close}
        dismissible={!done.isPending}
        title={t("form.visibility")}
        description={t("form.audienceLead")}
        footer={
          <Button
            block
            loading={done.isPending}
            disabled={(circle && !draft.circleId) || Object.keys(edits).length === 0}
            onClick={() => done.mutate()}
          >
            {t(props.stream ? "form.save" : "stage.choose")}
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <ChoiceGroup
            label={t("form.visibility")}
            value={draft.visibility}
            onChange={(visibility) => set({ visibility })}
            className="flex flex-col gap-2"
          >
            {/* Under 16 nothing open to everyone is offered (what a stream has stays). */}
            {offeredVisibilities(
              VISIBILITIES,
              (option) => option.value,
              limited,
              props.form.visibility,
            ).map(({ value, key, icon: Icon }) => (
              <Choice
                key={key}
                value={value}
                className={(checked) =>
                  cn(
                    "flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 py-2 text-start",
                    checked ? "border-ink bg-brand-soft" : "border-line bg-surface",
                  )
                }
              >
                <Icon className="size-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold">{t(`visibility.${key}`)}</span>
                  <span className="block text-xs text-ink-soft">{t(`visibility.${key}Hint`)}</span>
                </span>
                <Check
                  className={cn("size-5 shrink-0", draft.visibility !== value && "invisible")}
                />
              </Choice>
            ))}
          </ChoiceGroup>
          {circle && (
            <CircleField
              label={t("visibility.circlePick")}
              emptyText={t("visibility.circleNone")}
              missingText={t("visibility.circleMissing")}
              value={draft.circleId}
              onChange={(circleId) => set({ circleId })}
            />
          )}
          <LockedNote text={t("visibility.lockedNote")} />
        </div>
      </Dialog>
      {question}
    </>
  );
}

/** A named part of the settings. */
function Group({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-line pb-6 not-last:mb-6 not-last:border-b-2 last:pb-0">
      <div>
        <h3 className="text-base font-black">{title}</h3>
        {lead && <p className="text-xs text-ink-soft">{lead}</p>}
      </div>
      {children}
    </section>
  );
}

/**
 * Everything a stream is set up with besides its title and audience: what it is about, when it
 * starts, how it is delivered, how its chat behaves, and which camera and microphone are used.
 */
export function StageSettings({
  chat,
  giftsAgeRestricted,
  zone,
  broadcast,
  channels,
  ...props
}: StageDialogProps & {
  chat: live.ChatSettings;
  /** Gifts are for streamers of 18 and over: a younger one sees why viewers cannot send any. */
  giftsAgeRestricted: boolean;
  zone: string;
  broadcast: Broadcast;
  /** The choice of channel for a new stream, for someone with several. */
  channels?: ReactNode;
}) {
  const { t } = useTranslation("live");
  const { edits, draft, set, done, close, question } = useDialogEdits(props);
  const status = props.stream?.summary?.status ?? StreamStatus.UPCOMING;
  const ended = status === StreamStatus.ENDED;
  const [picked, setPicked] = useState<{ assetId: string; url: string }>();
  const thumbnail =
    draft.thumbnailAssetId === undefined
      ? imageUrl(props.stream?.summary?.thumbnail, 320)
      : draft.thumbnailAssetId === picked?.assetId
        ? picked?.url
        : undefined;
  const upload = useMutation({
    mutationFn: (image: File) => uploadAndProcess(image, { purpose: media.AssetPurpose.THUMBNAIL }),
    onSuccess: (asset, image) => {
      setPicked({ assetId: asset.id, url: URL.createObjectURL(image) });
      set({ thumbnailAssetId: asset.id });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  const file = useAddMedia({
    rules: THUMBNAIL,
    onAdd: ([image]) => upload.mutate(image),
    label: t("form.thumbnailChoose"),
  });
  const devices = (kind: MediaDeviceKind, fallback: string) =>
    deviceOptions(broadcast.devices, kind, fallback);

  return (
    <>
      <Dialog
        open={props.open}
        onOpenChange={close}
        dismissible={!done.isPending}
        title={t("stage.settings")}
        description={ended ? undefined : t("stage.settingsLead")}
        footer={
          <Button
            block
            loading={done.isPending}
            disabled={upload.isPending || (props.stream && Object.keys(edits).length === 0)}
            onClick={() => done.mutate()}
          >
            {t(props.stream ? "form.save" : "stage.choose")}
          </Button>
        }
      >
        <div data-testid="stage-settings">
          {channels}
          <Group title={t("form.about")}>
            <TextArea
              label={t("form.description")}
              value={draft.description}
              maxLength={5000}
              onChange={(event) => set({ description: event.target.value })}
            />
            {!ended && (
              <>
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
                <TextField
                  label={t("form.tags")}
                  hint={t("form.tagsHint")}
                  value={draft.tags}
                  onChange={(event) => set({ tags: event.target.value })}
                />
                <div className="flex flex-col gap-1.5">
                  <span className="px-1 text-sm font-bold text-ink-soft">
                    {t("form.thumbnail")}
                  </span>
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
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(!thumbnail && "invisible")}
                      icon={<Trash2 className="size-4" />}
                      onClick={() => set({ thumbnailAssetId: "" })}
                    >
                      {t("form.thumbnailRemove")}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Group>

          {status === StreamStatus.UPCOMING && (
            <Group title={t("form.schedule")} lead={t("form.scheduleLead")}>
              <div className="-mx-3 flex flex-col">
                <SwitchRow
                  label={t("form.scheduled")}
                  hint={t("form.scheduledHint")}
                  checked={draft.scheduled}
                  onChange={(scheduled) => set({ scheduled })}
                />
              </div>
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
              <div className="-mx-3 flex flex-col">
                <SwitchRow
                  label={t("stage.autoStart")}
                  hint={t("stage.autoStartHint")}
                  checked={draft.autoStart}
                  onChange={(autoStart) => set({ autoStart })}
                />
              </div>
            </Group>
          )}

          {!ended && (
            <>
              <Group title={t("form.delivery")}>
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
              </Group>
              <Group title={t("chatSettings.title")}>
                <div className="-mx-3">
                  <ChatSettingsFields
                    value={edits.chat ?? chat}
                    onChange={(next) => set({ chat: next })}
                  />
                </div>
              </Group>
              {broadcast.source !== "encoder" && (
                <Group title={t("stage.devices")}>
                  {broadcast.source === "camera" && (
                    <SelectField
                      label={t("publish.cameraDevice")}
                      value={broadcast.cameraId}
                      onChange={broadcast.setCameraId}
                      disabled={broadcast.sending}
                      options={devices("videoinput", t("publish.defaultCamera"))}
                    />
                  )}
                  <SelectField
                    label={t("publish.microphone")}
                    value={broadcast.microphoneId}
                    onChange={broadcast.setMicrophoneId}
                    disabled={broadcast.sending}
                    options={devices("audioinput", t("publish.defaultMicrophone"))}
                  />
                </Group>
              )}
            </>
          )}
        </div>
      </Dialog>
      {question}
    </>
  );
}
