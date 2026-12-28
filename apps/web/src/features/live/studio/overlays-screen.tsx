import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import {
  boundedNumber,
  liveQueries,
  OVERLAY_KINDS,
  OVERLAY_LIMIT,
  type OverlayKindKey,
  overlayCss,
  overlayKindKey,
  overlaySettings,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import {
  NEW_OVERLAY_FIELD_OF_REASON,
  newOverlayNameRule,
  OVERLAY_CSS_MAX,
  OVERLAY_FIELD_OF_REASON,
  OVERLAY_NAME_MAX,
  overlayCssRule,
  overlayNameRule,
} from "@tokuly/core/live/rules";
import { BarChart3, BellRing, MessageSquare, Plus, RefreshCw, Target, Trash2 } from "lucide-react";
import { type ComponentType, type ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { type LeaveGuard, useLeaveGuard } from "#/components/leave-guard";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FieldRow, TextField } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { selectStudioChannel, useStudioChannel } from "#/features/creator-studio/channel-selection";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { liveKeys, overlayClient } from "../api";
import { SampleWidget } from "../overlay/sample";
import { WIDGET_BASE_CSS } from "../overlay/widgets";
import { NoChannel, SecretField, Section } from "./shared";

const { OverlayKind, AlertKind, GoalKind } = live;

const ICONS: Record<OverlayKindKey, ComponentType<{ className?: string }>> = {
  chatBox: MessageSquare,
  alertBox: BellRing,
  goal: Target,
  poll: BarChart3,
};

const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "live" }));

/**
 * Draws its children inside a frame of their own, so a widget's CSS (which
 * styles `html` and `body` and sizes itself by the viewport) behaves as it
 * will in OBS and cannot leak into the app.
 */
function PreviewFrame({ css, children }: { css: string; children: ReactNode }) {
  const { t } = useTranslation("live");
  const frame = useRef<HTMLIFrameElement>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    // Only the document made from `srcDoc` counts: the frame starts out on a throwaway blank one.
    const attach = () => {
      const document = element.contentDocument;
      if (document?.URL === "about:srcdoc" && document.readyState === "complete")
        setBody(document.body);
    };
    attach();
    element.addEventListener("load", attach);
    return () => element.removeEventListener("load", attach);
  }, []);
  return (
    <div
      className="overflow-hidden rounded-2xl border-2 border-ink"
      // A checkerboard stands for whatever the broadcast shows behind the widget.
      style={{
        background: "repeating-conic-gradient(#5b5670 0% 25%, #3d3852 0% 50%) 50% / 24px 24px",
      }}
    >
      <iframe
        ref={frame}
        title={t("overlays.preview")}
        // Same colour scheme inside and out: otherwise the browser paints the frame opaque.
        srcDoc="<!doctype html><html style='color-scheme: light'><head><meta charset='utf-8'></head><body></body></html>"
        className="block h-72 w-full [color-scheme:light]"
        data-testid="overlay-preview"
      />
      {body &&
        createPortal(
          <>
            <style>{`${WIDGET_BASE_CSS}\n${css}`}</style>
            {children}
          </>,
          body,
        )}
    </div>
  );
}

/** The options of a widget, by its kind. */
function SettingsFields({
  settings,
  onChange,
}: {
  settings: live.OverlaySettings;
  onChange(next: live.OverlaySettings): void;
}) {
  const { t } = useTranslation("live");
  const widget = settings.widget;
  const put = (next: live.OverlaySettings["widget"]) => onChange({ ...settings, widget: next });
  if (widget.case === "chatBox") {
    const value = widget.value;
    const set = (patch: Partial<live.ChatBoxSettings>) =>
      put({ case: "chatBox", value: { ...value, ...patch } });
    return (
      <>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={t("overlays.chatBox.maxMessages")}
            type="number"
            min={1}
            max={50}
            value={String(value.maxMessages || 20)}
            onChange={(event) => set({ maxMessages: boundedNumber(event.target.value, 1, 50) })}
          />
          <TextField
            label={t("overlays.chatBox.fadeSeconds")}
            hint={t("overlays.chatBox.fadeHint")}
            type="number"
            min={0}
            max={600}
            value={String(value.fadeSeconds)}
            onChange={(event) => set({ fadeSeconds: boundedNumber(event.target.value, 0, 600) })}
          />
        </div>
        <div className="-mx-3 flex flex-col">
          <SwitchRow
            label={t("overlays.chatBox.avatars")}
            checked={!value.hideAvatars}
            onChange={(shown) => set({ hideAvatars: !shown })}
          />
          <SwitchRow
            label={t("overlays.chatBox.badges")}
            checked={!value.hideBadges}
            onChange={(shown) => set({ hideBadges: !shown })}
          />
          <SwitchRow
            label={t("overlays.chatBox.stamps")}
            checked={!value.hideStamps}
            onChange={(shown) => set({ hideStamps: !shown })}
          />
          <SwitchRow
            label={t("overlays.chatBox.gifts")}
            checked={!value.hideGifts}
            onChange={(shown) => set({ hideGifts: !shown })}
          />
        </div>
      </>
    );
  }
  if (widget.case === "alertBox") {
    const value = widget.value;
    const set = (patch: Partial<live.AlertBoxSettings>) =>
      put({ case: "alertBox", value: { ...value, ...patch } });
    return (
      <>
        <div className="-mx-3 flex flex-col">
          <SwitchRow
            label={t("overlays.alertBox.gifts")}
            checked={!value.hideGifts}
            onChange={(shown) => set({ hideGifts: !shown })}
          />
          <SwitchRow
            label={t("overlays.alertBox.subscribers")}
            checked={!value.hideSubscribers}
            onChange={(shown) => set({ hideSubscribers: !shown })}
          />
          <SwitchRow
            label={t("overlays.alertBox.raids")}
            checked={!value.hideRaids}
            onChange={(shown) => set({ hideRaids: !shown })}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={t("overlays.alertBox.minCoins")}
            type="number"
            min={0}
            value={String(value.minGiftCoins)}
            onChange={(event) =>
              set({ minGiftCoins: BigInt(boundedNumber(event.target.value, 0, 100_000)) })
            }
          />
          <TextField
            label={t("overlays.alertBox.duration")}
            type="number"
            min={2}
            max={30}
            value={String(value.durationSeconds || 6)}
            onChange={(event) => set({ durationSeconds: boundedNumber(event.target.value, 2, 30) })}
          />
        </div>
        <TextField
          label={t("overlays.alertBox.giftTemplate")}
          hint={t("overlays.alertBox.templateHint")}
          maxLength={200}
          value={value.giftTemplate}
          onChange={(event) => set({ giftTemplate: event.target.value })}
        />
        <TextField
          label={t("overlays.alertBox.subscriberTemplate")}
          maxLength={200}
          value={value.subscriberTemplate}
          onChange={(event) => set({ subscriberTemplate: event.target.value })}
        />
        <TextField
          label={t("overlays.alertBox.raidTemplate")}
          maxLength={200}
          value={value.raidTemplate}
          onChange={(event) => set({ raidTemplate: event.target.value })}
        />
      </>
    );
  }
  if (widget.case === "goal") {
    const value = widget.value;
    const set = (patch: Partial<live.GoalSettings>) =>
      put({ case: "goal", value: { ...value, ...patch } });
    return (
      <>
        <SelectField
          label={t("overlays.goal.kind")}
          value={String(value.kind || GoalKind.COINS)}
          onChange={(next) => set({ kind: Number(next) as live.GoalKind })}
          options={[
            { value: String(GoalKind.COINS), label: t("overlays.goal.coins") },
            { value: String(GoalKind.SUBSCRIBERS), label: t("overlays.goal.subscribers") },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={t("overlays.goal.title")}
            maxLength={60}
            value={value.title}
            onChange={(event) => set({ title: event.target.value })}
          />
          <TextField
            label={t("overlays.goal.target")}
            type="number"
            min={1}
            value={String(value.target)}
            onChange={(event) =>
              set({ target: BigInt(boundedNumber(event.target.value, 1, 1_000_000_000)) })
            }
          />
        </div>
        <div className="-mx-3">
          <SwitchRow
            label={t("overlays.goal.numbers")}
            checked={!value.hideNumbers}
            onChange={(shown) => set({ hideNumbers: !shown })}
          />
        </div>
      </>
    );
  }
  if (widget.case === "poll") {
    const value = widget.value;
    const set = (patch: Partial<live.PollWidgetSettings>) =>
      put({ case: "poll", value: { ...value, ...patch } });
    return (
      <div className="-mx-3 flex flex-col">
        <SwitchRow
          label={t("overlays.poll.hideWhenIdle")}
          hint={t("overlays.poll.hideWhenIdleHint")}
          checked={value.hideWhenIdle}
          onChange={(hideWhenIdle) => set({ hideWhenIdle })}
        />
        <SwitchRow
          label={t("overlays.poll.voteCounts")}
          checked={!value.hideVoteCounts}
          onChange={(shown) => set({ hideVoteCounts: !shown })}
        />
      </div>
    );
  }
  return null;
}

/** One widget's configurator: its style and options with a preview that follows, and the URL for OBS. */
function OverlayEditor({
  overlay,
  presets,
  channelId,
  onUnsaved,
}: {
  overlay: live.Overlay;
  presets: live.OverlayPreset[];
  channelId: string;
  onUnsaved(unsaved: boolean): void;
}) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      name: overlay.name,
      preset: overlay.preset,
      customCss: overlay.customCss,
      settings: overlaySettings(overlay),
    },
    onSubmitMeta: { resetGoal: false },
    onSubmit: async ({ value, formApi, meta: { resetGoal } }) => {
      try {
        const response = await overlayClient().updateOverlay({
          overlayId: overlay.id,
          ...value,
          name: value.name.trim(),
          resetGoal,
        });
        // What was changed while it was on its way is still to be saved.
        if (formApi.state.values === value) formApi.reset(value, { keepDefaultValues: true });
        store(response.overlay);
        say(LIVE_ANSWERS, resetGoal ? "overlays.goalReset" : "overlays.saved");
      } catch (error) {
        showRefusal(formApi, error, OVERLAY_FIELD_OF_REASON, "live");
      }
    },
  });
  const { preset, customCss, settings } = useStore(form.store, (state) => state.values);
  const dirty = useStore(form.store, (state) => state.isDirty);
  useEffect(() => {
    onUnsaved(dirty);
    return () => onUnsaved(false);
  }, [dirty, onUnsaved]);
  const [deleting, setDeleting] = useState(false);
  const [rotating, setRotating] = useState(false);
  const kindPresets = presets.filter((candidate) => candidate.kind === overlay.kind);
  const presetCss = kindPresets.find((candidate) => candidate.id === preset)?.css ?? "";

  const store = (next: live.Overlay | undefined) => {
    if (!next) return;
    queryClient.setQueryData<live.Overlay[]>(liveKeys.overlays(channelId), (current) =>
      current?.map((existing) => (existing.id === next.id ? next : existing)),
    );
  };
  const rotate = useMutation({
    mutationFn: () => overlayClient().rotateOverlayToken({ overlayId: overlay.id }),
    onSuccess: (response) => {
      store(response.overlay);
      setRotating(false);
      say(LIVE_ANSWERS, "overlays.rotated");
    },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: () => overlayClient().deleteOverlay({ overlayId: overlay.id }),
    onSuccess: () => {
      queryClient.setQueryData<live.Overlay[]>(liveKeys.overlays(channelId), (current) =>
        current?.filter((existing) => existing.id !== overlay.id),
      );
      say(LIVE_ANSWERS, "overlays.deleted");
    },
    onError: fail,
  });
  const test = useMutation({
    mutationFn: (kind: live.AlertKind) => overlayClient().sendTestAlert({ channelId, kind }),
    onSuccess: (response) =>
      say(LIVE_ANSWERS, "overlays.testSent", { count: response.overlayCount }),
    onError: fail,
  });

  const kindKey = overlayKindKey(overlay.kind);
  return (
    <div className="flex flex-col gap-4" data-testid="overlay-editor">
      <SecretField
        // A new address starts out masked.
        key={overlay.token}
        label={t("overlays.url")}
        value={overlay.url}
        kind="url"
        hint={t("overlays.urlHint")}
      />
      <PreviewFrame css={overlayCss(presetCss, customCss)}>
        <SampleWidget settings={settings} />
      </PreviewFrame>
      <form.AppForm>
        <form.Form className="flex flex-col gap-4">
          <FieldRow className="grid gap-3 sm:grid-cols-2">
            <form.AppField name="name" validators={{ onChange: overlayNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="live"
                  label={t("overlays.name")}
                  maxLength={OVERLAY_NAME_MAX}
                />
              )}
            </form.AppField>
            <SelectField
              label={t("overlays.preset")}
              value={preset}
              onChange={(next) => form.setFieldValue("preset", next)}
              options={kindPresets.map((candidate) => ({
                value: candidate.id,
                label:
                  (i18n.language.startsWith("ja") ? candidate.name?.ja : candidate.name?.en) ||
                  candidate.id,
              }))}
            />
          </FieldRow>
          <SettingsFields
            settings={settings}
            onChange={(next) => form.setFieldValue("settings", next)}
          />
          <form.AppField name="customCss" validators={{ onChange: overlayCssRule }}>
            {(field) => (
              <field.TextArea
                namespace="live"
                label={t("overlays.customCss")}
                hint={t("overlays.customCssHint")}
                maxLength={OVERLAY_CSS_MAX}
                spellCheck={false}
              />
            )}
          </form.AppField>
          <div className="flex flex-wrap gap-2">
            <form.SubmitButton disabled={!dirty}>{t("common:actions.save")}</form.SubmitButton>
            {overlay.kind === OverlayKind.GOAL && (
              <Button
                variant="secondary"
                onClick={() => void form.handleSubmit({ resetGoal: true })}
              >
                {t("overlays.resetGoal")}
              </Button>
            )}
            {overlay.kind === OverlayKind.ALERT_BOX &&
              (
                [
                  [AlertKind.GIFT, "gift"],
                  [AlertKind.SUBSCRIBER, "subscriber"],
                  [AlertKind.RAID, "raid"],
                ] as const
              ).map(([alertKind, key]) => (
                <Button
                  key={key}
                  variant="secondary"
                  size="sm"
                  className="h-11"
                  disabled={test.isPending}
                  onClick={() => test.mutate(alertKind)}
                >
                  {t(`overlays.test.${key}`)}
                </Button>
              ))}
            <span className="flex-1" />
            <Button
              variant="ghost"
              icon={<RefreshCw className="size-4" />}
              onClick={() => setRotating(true)}
            >
              {t("overlays.rotate")}
            </Button>
            <Button
              variant="ghost"
              className="text-danger"
              icon={<Trash2 className="size-4" />}
              onClick={() => setDeleting(true)}
            >
              {t("common:actions.delete")}
            </Button>
          </div>
        </form.Form>
      </form.AppForm>
      <ConfirmDialog
        open={rotating}
        onOpenChange={setRotating}
        title={t("overlays.rotateTitle")}
        description={t("overlays.rotateBody")}
        confirmLabel={t("overlays.rotate")}
        danger
        loading={rotate.isPending}
        onConfirm={() => rotate.mutate()}
      />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("overlays.deleteTitle", { name: overlay.name || t(`overlays.kinds.${kindKey}`) })}
        description={t("overlays.deleteBody")}
        confirmLabel={t("common:actions.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}

function Overlays({
  channelId,
  ask,
  onUnsaved,
  creating,
  onCreating: setCreating,
}: {
  channelId: string;
  /** The form of a new widget is open: its button is in the page's header. */
  creating: boolean;
  onCreating(creating: boolean): void;
  /** Asks before the open widget is closed with unsaved changes. */
  ask: LeaveGuard["ask"];
  onUnsaved(unsaved: boolean): void;
}) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const overlays = useQuery(liveQueries.overlays(overlayClient, channelId));
  const presets = useQuery(liveQueries.overlayPresets(overlayClient));
  const form = useAppForm({
    defaultValues: { kind: OverlayKind.CHAT_BOX as live.OverlayKind, name: "" },
    onSubmit: async ({ value, formApi }) => {
      const { kind } = value;
      try {
        const { overlay } = await overlayClient().createOverlay({
          channelId,
          kind,
          name: value.name.trim() || t(`overlays.kinds.${overlayKindKey(kind)}`),
          preset: "",
          customCss: "",
        });
        if (overlay) {
          queryClient.setQueryData<live.Overlay[]>(liveKeys.overlays(channelId), (current) => [
            ...(current ?? []),
            overlay,
          ]);
          setOpenId(overlay.id);
        }
        setCreating(false);
        say(LIVE_ANSWERS, "overlays.created");
      } catch (error) {
        showRefusal(formApi, error, NEW_OVERLAY_FIELD_OF_REASON, "live");
      }
    },
  });
  const kind = useStore(form.store, (state) => state.values.kind);

  if (notRead(overlays) || notRead(presets))
    return <NotRead query={[overlays, presets]} namespace="live" />;
  const list = overlays.data ?? [];
  return (
    <>
      <p className="mb-4 text-sm leading-relaxed text-ink-soft">{t("overlays.lead")}</p>
      {list.length === 0 ? (
        <EmptyState
          emoji="🧩"
          title={t("overlays.emptyTitle")}
          body={t("overlays.emptyBody")}
          action={
            <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
              {t("overlays.add")}
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((overlay) => {
            const key = overlayKindKey(overlay.kind);
            const Icon = ICONS[key];
            const open = openId === overlay.id;
            return (
              <Section
                key={overlay.id}
                title={overlay.name || t(`overlays.kinds.${key}`)}
                lead={t(`overlays.kinds.${key}`)}
                actions={
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-expanded={open}
                    icon={<Icon className="size-4" />}
                    onClick={() => ask(() => setOpenId(open ? null : overlay.id))}
                  >
                    {t(open ? "overlays.close" : "overlays.configure")}
                  </Button>
                }
                className={cn(!open && "[&>div:last-child]:hidden")}
              >
                {open && (
                  <OverlayEditor
                    key={overlay.id}
                    onUnsaved={onUnsaved}
                    overlay={overlay}
                    presets={presets.data ?? []}
                    channelId={channelId}
                  />
                )}
              </Section>
            );
          })}
        </div>
      )}
      <form.AppForm>
        <FormDialog
          open={creating}
          onOpenChange={setCreating}
          title={t("overlays.addTitle")}
          cancelLabel={false}
          submitLabel={t("overlays.create")}
        >
          <fieldset className="grid grid-cols-2 gap-2">
            <legend className="mb-2 px-1 text-sm font-bold text-ink-soft">
              {t("overlays.kind")}
            </legend>
            {OVERLAY_KINDS.map((entry) => {
              const Icon = ICONS[entry.key];
              return (
                <button
                  key={entry.key}
                  type="button"
                  aria-pressed={kind === entry.kind}
                  onClick={() => form.setFieldValue("kind", entry.kind)}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left",
                    kind === entry.kind ? "border-ink bg-brand-soft" : "border-line",
                  )}
                >
                  <Icon className="size-5" />
                  <span className="text-sm font-black">{t(`overlays.kinds.${entry.key}`)}</span>
                  <span className="text-xs text-ink-soft">
                    {t(`overlays.kindHints.${entry.key}`)}
                  </span>
                </button>
              );
            })}
          </fieldset>
          <form.AppField name="name" validators={{ onChange: newOverlayNameRule }}>
            {(field) => (
              <field.TextField
                namespace="live"
                label={t("overlays.name")}
                hint={t("overlays.nameHint")}
                maxLength={OVERLAY_NAME_MAX}
              />
            )}
          </form.AppField>
        </FormDialog>
      </form.AppForm>
    </>
  );
}

/** `/studio/live/overlays`: the OBS widgets of a channel and their configurators. */
export function OverlaysScreen() {
  const { t } = useTranslation("live");
  const { query, channels, channel } = useStudioChannel();
  const channelId = channel?.summary?.id;
  const [unsaved, setUnsaved] = useState(false);
  const [creating, setCreating] = useState(false);
  const overlays = useQuery({
    ...liveQueries.overlays(overlayClient, channelId ?? ""),
    enabled: Boolean(channelId),
  });
  const guard = useLeaveGuard(unsaved);
  return (
    <Page
      title={t("overlays.title")}
      back="/studio/live"
      actions={
        channelId && (
          <NewButton
            disabled={!overlays.data || overlays.data.length >= OVERLAY_LIMIT}
            // The new widget opens in place of the one that is open.
            onClick={() => guard.ask(() => setCreating(true))}
          >
            {t("overlays.add")}
          </NewButton>
        )
      }
    >
      {notRead(query) ? (
        <NotRead query={query} namespace="live" />
      ) : !channelId ? (
        <NoChannel />
      ) : (
        <>
          {guard.question}
          <ChannelPicker
            className="mb-4"
            channels={channels}
            selectedId={channelId}
            onSelect={(id) => guard.ask(() => selectStudioChannel(id))}
          />
          <Overlays
            key={channelId}
            channelId={channelId}
            ask={guard.ask}
            onUnsaved={setUnsaved}
            creating={creating}
            onCreating={setCreating}
          />
        </>
      )}
    </Page>
  );
}
