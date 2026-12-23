import { useQuery, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import {
  liveKeys,
  liveQueries,
  OVERLAY_KINDS,
  OVERLAY_LIMIT,
  type OverlayKindKey,
  overlayKindKey,
  overlaySettings,
} from "@tokuly/core/live";
import {
  BarChart3,
  BellRing,
  type LucideIcon,
  MessageSquare,
  Plus,
  RefreshCw,
  Target,
  Trash2,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { confirm } from "#/components/confirm";
import { SelectField } from "#/components/form-rows";
import { useLeaveGuard } from "#/components/leave-guard";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { ChannelPicker } from "#/features/video/studio/channel-picker";
import { useStudioChannel } from "#/features/video/studio/data";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { overlayClient } from "../data";
import { OverlayPreview } from "./overlay-preview";
import { OverlaySettingsFields } from "./overlay-settings";
import { NoChannel } from "./parts";
import { SecretField } from "./secret-field";
import { useWrite } from "./write";

const { OverlayKind, AlertKind } = live;

const ICONS: Record<OverlayKindKey, LucideIcon> = {
  chatBox: MessageSquare,
  alertBox: BellRing,
  goal: Target,
  poll: BarChart3,
};

const NAME_LENGTH = 50;
const CSS_LENGTH = 50_000;

/** `/studio/live/overlays`: the OBS widgets of a channel: their URLs, how they look, and new ones. */
export function OverlaysScreen() {
  const { query, channels, channel, select } = useStudioChannel();
  const channelId = channel?.summary?.id;
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return (
      <LoadFailed
        testID="overlays-error"
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  if (!channelId)
    return (
      <Page>
        <NoChannel />
      </Page>
    );
  return (
    <Overlays
      key={channelId}
      channelId={channelId}
      picker={
        channels.length > 1 && (
          <View className="-mx-4">
            <ChannelPicker channels={channels} selectedId={channelId} onSelect={select} />
          </View>
        )
      }
    />
  );
}

function Overlays({ channelId, picker }: { channelId: string; picker: React.ReactNode }) {
  const { t } = useTranslation(["live", "video", "shorts"]);
  const { colors } = useTheme();
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  // What the open widget's form holds and has not saved.
  const [unsaved, setUnsaved] = useState(false);
  const overlays = useQuery(liveQueries.overlays(overlayClient, channelId));
  const presets = useQuery(liveQueries.overlayPresets(overlayClient));
  const leaving = (leave: () => void) =>
    void confirm({
      title: t("common:unsaved.title"),
      confirmLabel: t("common:unsaved.leave"),
      cancelLabel: t("common:unsaved.keep"),
      danger: true,
      onConfirm: leave,
    });
  useLeaveGuard(unsaved, leaving);
  const open = (id: string | null) => {
    const go = () => {
      setUnsaved(false);
      setOpenId(id);
    };
    if (unsaved) leaving(go);
    else go();
  };

  if (overlays.isPending || presets.isPending) return <Spinner />;
  const failed = overlays.isLoadingError ? overlays : presets.isLoadingError ? presets : null;
  if (failed)
    return (
      <LoadFailed
        testID="overlays-error"
        error={failed.error}
        namespace="live"
        retry={() => {
          void overlays.refetch();
          void presets.refetch();
        }}
      />
    );
  const list = overlays.data ?? [];
  const add = (
    <Button
      testID="overlay-add"
      variant={list.length === 0 ? "primary" : "secondary"}
      icon={<Plus size={18} color={list.length === 0 ? colors["on-brand"] : colors.ink} />}
      onPress={() => setCreating(true)}
    >
      {t("overlays.add")}
    </Button>
  );
  return (
    <Page testID="live-overlays" refresh={() => overlays.refetch()}>
      {picker}
      <Text className="px-1 text-sm leading-relaxed text-ink-soft">{t("overlays.lead")}</Text>
      {list.length === 0 ? (
        <EmptyState
          emoji="🧩"
          title={t("overlays.emptyTitle")}
          body={t("overlays.emptyBody")}
          action={add}
        />
      ) : (
        <>
          {list.map((overlay) => {
            const key = overlayKindKey(overlay.kind);
            const Icon = ICONS[key];
            const shown = openId === overlay.id;
            return (
              <Card key={overlay.id} testID={`overlay-${overlay.id}`} className="gap-4 p-4">
                <View className="flex-row items-center gap-3">
                  <Icon size={22} color={colors.ink} />
                  <View className="min-w-0 flex-1">
                    <Text numberOfLines={2} className="text-base font-black text-ink">
                      {overlay.name || t(`overlays.kinds.${key}`)}
                    </Text>
                    <Text className="text-xs text-ink-soft">{t(`overlays.kinds.${key}`)}</Text>
                  </View>
                  <Button
                    testID="overlay-configure"
                    size="sm"
                    variant="secondary"
                    onPress={() => open(shown ? null : overlay.id)}
                  >
                    {t(shown ? "overlays.close" : "overlays.configure")}
                  </Button>
                </View>
                {shown && (
                  <OverlayEditor
                    overlay={overlay}
                    presets={presets.data ?? []}
                    channelId={channelId}
                    onUnsaved={setUnsaved}
                  />
                )}
              </Card>
            );
          })}
          {list.length < OVERLAY_LIMIT && <View className="self-start">{add}</View>}
        </>
      )}
      {creating && (
        <NewOverlay
          channelId={channelId}
          onClose={() => setCreating(false)}
          onCreated={(overlay) => open(overlay.id)}
        />
      )}
    </Page>
  );
}

/** A new widget: what kind, and a name to tell it apart. It opens ready to be set up. */
function NewOverlay({
  channelId,
  onClose,
  onCreated,
}: {
  channelId: string;
  onClose(): void;
  onCreated(overlay: live.Overlay): void;
}) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<live.OverlayKind>(OverlayKind.CHAT_BOX);
  const [name, setName] = useState("");
  const add = useWrite(
    `overlay-new-${channelId}`,
    (account, asked: { kind: live.OverlayKind; name: string }) =>
      account.api.service(live.OverlayService).createOverlay({ channelId, ...asked }),
    ({ overlay }) => {
      onClose();
      if (!overlay) return;
      queryClient.setQueryData<live.Overlay[]>(liveKeys.overlays(channelId), (current) => [
        ...(current ?? []),
        overlay,
      ]);
      toast.success(t("overlays.created"));
      onCreated(overlay);
    },
    // Said above the button, not in a toast: one is drawn under an open sheet.
    { once: true, failed: () => {} },
  );
  return (
    <Sheet visible onClose={onClose} dismissible={!add.isPending} testID="overlay-new">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {t("overlays.addTitle")}
        </Text>
        <Field label={t("overlays.kind")}>
          <View accessibilityRole="radiogroup" className="gap-2">
            {OVERLAY_KINDS.map((entry) => {
              const Icon = ICONS[entry.key];
              const chosen = kind === entry.kind;
              return (
                <Pressable
                  key={entry.key}
                  testID={`overlay-kind-${entry.key}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: chosen }}
                  disabled={add.isPending}
                  onPress={() => setKind(entry.kind)}
                  className={`flex-row items-center gap-3 rounded-2xl border-2 p-3 ${chosen ? "border-ink bg-brand-soft" : "border-line"}`}
                >
                  <Icon size={20} color={colors.ink} />
                  <View className="flex-1">
                    <Text className="text-sm font-black text-ink">
                      {t(`overlays.kinds.${entry.key}`)}
                    </Text>
                    <Text className="text-xs text-ink-soft">
                      {t(`overlays.kindHints.${entry.key}`)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Field>
        <TextField
          testID="overlay-new-name"
          label={t("overlays.name")}
          hint={t("overlays.nameHint")}
          value={name}
          maxLength={NAME_LENGTH}
          editable={!add.isPending}
          onChangeText={setName}
        />
        {add.error && (
          <Text
            testID="overlay-new-error"
            accessibilityLiveRegion="polite"
            className="text-center text-sm font-bold text-danger"
          >
            {errorMessage(add.error, { namespace: "live" })}
          </Text>
        )}
        <Button
          testID="overlay-create"
          block
          loading={add.isPending}
          onPress={() =>
            add.write({ kind, name: name.trim() || t(`overlays.kinds.${overlayKindKey(kind)}`) })
          }
        >
          {t("overlays.create")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}

/** What the form of a widget says; `touched` are its options once one was changed. */
type OverlayForm = {
  name: string;
  preset: string;
  customCss: string;
  touched: live.OverlaySettings | undefined;
};

/** One widget: the URL for OBS, a preview that follows the form, and its style and options. */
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
  const { t, i18n } = useTranslation(["live", "common"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [name, setName] = useState(overlay.name);
  const [preset, setPreset] = useState(overlay.preset);
  const [customCss, setCustomCss] = useState(overlay.customCss);
  // `undefined` until an option is touched: then a save leaves what is stored alone.
  const [touched, setTouched] = useState<live.OverlaySettings>();
  const settings = touched ?? overlaySettings(overlay);
  const dirty =
    name.trim() !== overlay.name ||
    preset !== overlay.preset ||
    customCss !== overlay.customCss ||
    touched !== undefined;
  useEffect(() => onUnsaved(dirty), [dirty, onUnsaved]);
  const styles = presets.filter((candidate) => candidate.kind === overlay.kind);
  const presetCss = styles.find((candidate) => candidate.id === preset)?.css ?? "";

  const store = (next: live.Overlay | undefined) => {
    if (!next) return;
    queryClient.setQueryData<live.Overlay[]>(liveKeys.overlays(channelId), (current) =>
      current?.map((existing) => (existing.id === next.id ? next : existing)),
    );
  };
  const save = useWrite(
    `overlay-${overlay.id}`,
    (account, asked: { form: OverlayForm; resetGoal: boolean }) =>
      account.api.service(live.OverlayService).updateOverlay({
        overlayId: overlay.id,
        name: asked.form.name.trim() === overlay.name ? undefined : asked.form.name.trim(),
        preset: asked.form.preset === overlay.preset ? undefined : asked.form.preset,
        customCss: asked.form.customCss === overlay.customCss ? undefined : asked.form.customCss,
        settings: asked.form.touched,
        resetGoal: asked.resetGoal,
      }),
    ({ overlay: next }, { form, resetGoal }) => {
      store(next);
      // What was typed since the tap is not saved yet, and stays.
      if (next) {
        setName((current) => (current === form.name ? next.name : current));
        setPreset((current) => (current === form.preset ? next.preset : current));
        setCustomCss((current) => (current === form.customCss ? next.customCss : current));
      }
      setTouched((current) => (current === form.touched ? undefined : current));
      toast.success(t(resetGoal ? "overlays.goalReset" : "overlays.saved"));
    },
    { once: true },
  );
  const rotate = useWrite(
    `overlay-${overlay.id}`,
    (account) =>
      account.api.service(live.OverlayService).rotateOverlayToken({ overlayId: overlay.id }),
    (answer) => {
      store(answer.overlay);
      toast.success(t("overlays.rotated"));
    },
    { once: true },
  );
  const remove = useWrite(
    `overlay-${overlay.id}`,
    (account) => account.api.service(live.OverlayService).deleteOverlay({ overlayId: overlay.id }),
    () => {
      onUnsaved(false);
      queryClient.setQueryData<live.Overlay[]>(liveKeys.overlays(channelId), (current) =>
        current?.filter((existing) => existing.id !== overlay.id),
      );
      toast.success(t("overlays.deleted"));
    },
    { once: true },
  );
  const test = useWrite(
    `overlay-test-${channelId}`,
    (account, kind: live.AlertKind) =>
      account.api.service(live.OverlayService).sendTestAlert({ channelId, kind }),
    (answer) => toast.success(t("overlays.testSent", { count: answer.overlayCount })),
    { once: true },
  );
  const form = { name, preset, customCss, touched };
  const saving = save.isPending;

  return (
    <View testID="overlay-editor" className="gap-4">
      <SecretField
        share
        testID="overlay-url"
        label={t("overlays.url")}
        value={overlay.url}
        kind="url"
        hint={t("overlays.urlHint")}
      />
      <OverlayPreview draft={{ presetCss, customCss, settings }} />
      {overlay.kind === OverlayKind.ALERT_BOX && (
        <View className="flex-row flex-wrap gap-2">
          {(
            [
              [AlertKind.GIFT, "gift"],
              [AlertKind.SUBSCRIBER, "subscriber"],
              [AlertKind.RAID, "raid"],
            ] as const
          ).map(([kind, key]) => (
            <Button
              key={key}
              testID={`overlay-test-${key}`}
              size="sm"
              variant="secondary"
              disabled={test.isPending}
              onPress={() => test.write(kind)}
            >
              {t(`overlays.test.${key}`)}
            </Button>
          ))}
        </View>
      )}
      <TextField
        testID="overlay-name"
        label={t("overlays.name")}
        value={name}
        maxLength={NAME_LENGTH}
        onChangeText={setName}
      />
      <View className="overflow-hidden rounded-card bg-surface-2">
        <SelectField
          testID="overlay-preset"
          label={t("overlays.preset")}
          value={preset}
          onChange={setPreset}
          options={styles.map((candidate) => ({
            value: candidate.id,
            label:
              (i18n.language.startsWith("ja") ? candidate.name?.ja : candidate.name?.en) ||
              candidate.id,
          }))}
        />
      </View>
      <OverlaySettingsFields settings={settings} onChange={setTouched} />
      <TextField
        testID="overlay-css"
        label={t("overlays.customCss")}
        hint={t("overlays.customCssHint")}
        value={customCss}
        maxLength={CSS_LENGTH}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        onChangeText={setCustomCss}
      />
      <Button
        testID="overlay-save"
        block
        loading={saving && !save.asked?.resetGoal}
        disabled={!dirty || !name.trim() || saving}
        onPress={() => save.write({ form, resetGoal: false })}
      >
        {t("common:actions.save")}
      </Button>
      {overlay.kind === OverlayKind.GOAL && (
        <Button
          testID="overlay-reset"
          block
          variant="secondary"
          loading={save.asked?.resetGoal}
          disabled={saving || !name.trim()}
          onPress={() => save.write({ form, resetGoal: true })}
        >
          {t("overlays.resetGoal")}
        </Button>
      )}
      <View className="flex-row flex-wrap justify-between gap-2">
        <Button
          testID="overlay-rotate"
          size="sm"
          variant="secondary"
          icon={<RefreshCw size={16} color={colors.ink} />}
          loading={rotate.isPending}
          onPress={() =>
            rotate.ask(
              {
                title: t("overlays.rotateTitle"),
                description: t("overlays.rotateBody"),
                confirmLabel: t("overlays.rotate"),
                danger: true,
              },
              undefined,
            )
          }
        >
          {t("overlays.rotate")}
        </Button>
        <Button
          testID="overlay-delete"
          size="sm"
          variant="danger"
          icon={<Trash2 size={16} color="#ffffff" />}
          loading={remove.isPending}
          onPress={() =>
            remove.ask(
              {
                title: t("overlays.deleteTitle", {
                  name: overlay.name || t(`overlays.kinds.${overlayKindKey(overlay.kind)}`),
                }),
                description: t("overlays.deleteBody"),
                confirmLabel: t("common:actions.delete"),
                danger: true,
              },
              undefined,
            )
          }
        >
          {t("common:actions.delete")}
        </Button>
      </View>
    </View>
  );
}
