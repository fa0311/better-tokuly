import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { identity, toMillis } from "@tokuly/api";
import { compactDuration } from "@tokuly/core/format";
import { profileKeys } from "@tokuly/core/profile";
import { STATUS_TEXT_MAX, statusTextRule } from "@tokuly/core/profile/rules";
import {
  currentStatus,
  lastTwoEmoji,
  STATUS_DURATIONS,
  STATUS_PRESETS,
  type StatusDuration,
  statusSeconds,
} from "@tokuly/core/profile/status";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { reasonOf, savedWhole, showRefusal, useAppForm } from "#/components/form";
import { Section } from "#/components/page";
import { RemoveButton } from "#/components/remove-button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useSessionStore } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { adoptMe } from "./data";

/** ひとこと, as the web's `StatusCard`: what stands beside the name now, and its editor. */
export function StatusSection({ me }: { me: identity.Me }) {
  const { t, i18n } = useTranslation("settings");
  const [editing, setEditing] = useState(false);
  const status = currentStatus(me);
  return (
    <Section title={t("profile.status.title")} lead={t("profile.status.lead")}>
      <View className="flex-row items-center gap-3 p-4">
        <View className="min-w-0 flex-1">
          {status ? (
            <>
              <Text testID="status-now" className="font-bold text-ink" numberOfLines={2}>
                {[status.emoji, status.text].filter(Boolean).join(" ")}
              </Text>
              <Text className="mt-1 text-xs font-bold text-ink-faint">
                {status.expiresAt
                  ? t("profile.status.remaining", {
                      duration: compactDuration(
                        i18n.language,
                        toMillis(status.expiresAt) - Date.now(),
                      ),
                    })
                  : t("profile.status.untilCleared")}
              </Text>
            </>
          ) : (
            <Text className="text-sm text-ink-soft">{t("profile.status.none")}</Text>
          )}
        </View>
        <Button
          testID="status-edit"
          size="sm"
          variant={status ? "secondary" : "lime"}
          onPress={() => setEditing(true)}
        >
          {status ? t("profile.status.edit") : t("profile.status.set")}
        </Button>
      </View>
      {editing && <StatusSheet status={status} onClose={() => setEditing(false)} />}
    </Section>
  );
}

function StatusSheet({
  status,
  onClose,
}: {
  status: identity.Status | undefined;
  onClose(): void;
}) {
  const { t } = useTranslation("settings");
  const query = useQueryClient();
  /** False for an account that left meanwhile. */
  const send = async (emoji: string, text: string, expiresInSeconds: number) => {
    const done = await asAccount(async (account) => {
      const response = await account.api
        .service(identity.AccountService)
        .setStatus({ emoji, text, expiresInSeconds });
      const { state } = useSessionStore.getState();
      return (
        state.status === "signedIn" && adoptMe(account, { ...state.me, status: response.status })
      );
    });
    if (!done) return false;
    void query.invalidateQueries({ queryKey: profileKeys.profiles });
    say(SETTINGS_ANSWERS, emoji || text ? "profile.status.saved" : "profile.status.cleared");
    return true;
  };
  const clear = useMutation({
    mutationFn: () => send("", "", 0),
    onSuccess: (done) => {
      if (done) onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });
  const saysSomething = (value: { emoji: string; text: string }) =>
    Boolean(value.emoji || value.text.trim());
  const form = useAppForm({
    defaultValues: {
      emoji: status?.emoji ?? "",
      text: status?.text ?? "",
      duration: "4h" as StatusDuration,
    },
    onSubmit: async ({ value, formApi }) => {
      // The keyboard's own key is there before the button can be pressed: nothing at all would clear the status.
      if (clear.isPending || !saysSomething(value)) return;
      try {
        const { emoji, text, duration } = value;
        const done = await send(lastTwoEmoji(emoji), text.trim(), statusSeconds(duration));
        if (done && savedWhole(formApi, value)) onClose();
      } catch (error) {
        showRefusal(formApi, error, { STATUS_INVALID: "text" }, "settings");
      }
    },
  });
  const { emoji, text, duration } = useStore(form.store, (state) => state.values);
  const busy = useStore(form.store, (state) => state.isSubmitting) || clear.isPending;
  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="status-sheet">
      <form.AppForm>
        <FormScrollView
          contentContainerClassName="gap-4 px-2 pb-2"
          footer={
            <>
              <form.SubmitButton
                testID="status-save"
                block
                disabled={clear.isPending || !saysSomething({ emoji, text })}
              >
                {t("profile.status.save")}
              </form.SubmitButton>
              {status && (
                <RemoveButton testID="status-clear" disabled={busy} onPress={() => clear.mutate()}>
                  {t("profile.status.clear")}
                </RemoveButton>
              )}
            </>
          }
        >
          <Heading>{t("profile.status.dialogTitle")}</Heading>
          <FieldRow className="flex-row gap-2">
            <form.AppField
              name="emoji"
              listeners={{
                onChange: ({ value, fieldApi }) => {
                  const kept = lastTwoEmoji(value);
                  if (kept !== value) fieldApi.setValue(kept);
                },
              }}
            >
              {(field) => (
                <View className="w-16">
                  <field.TextField
                    testID="status-emoji"
                    next="text"
                    label={t("profile.status.emoji")}
                    labelHidden
                    placeholder="🙂"
                    autoComplete="off"
                    style={{ textAlign: "center" }}
                  />
                </View>
              )}
            </form.AppField>
            <View className="min-w-0 flex-1">
              <form.AppField
                name="text"
                validators={{
                  onChange: ({ value }) =>
                    reasonOf(statusTextRule, value) &&
                    t("profile.status.tooLong", { max: STATUS_TEXT_MAX }),
                }}
              >
                {(field) => (
                  <field.TextField
                    live
                    testID="status-text"
                    sends
                    label={t("profile.status.text")}
                    labelHidden
                    placeholder={t("profile.status.placeholder")}
                    autoComplete="off"
                  />
                )}
              </form.AppField>
            </View>
          </FieldRow>
          <View className="gap-2">
            <Text className="px-1 text-sm font-bold text-ink-soft">
              {t("profile.status.quick")}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {STATUS_PRESETS.map((preset) => {
                const label = t(`profile.status.presets.${preset.key}`);
                const active = emoji === preset.emoji && text === label;
                return (
                  <Pressable
                    key={preset.key}
                    testID={`status-preset-${preset.key}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      form.setFieldValue("emoji", preset.emoji);
                      form.setFieldValue("text", label);
                    }}
                    className={`h-11 flex-row items-center gap-1.5 rounded-full border-2 px-3 ${
                      active ? "border-ink bg-brand" : "border-line bg-surface active:bg-surface-2"
                    }`}
                  >
                    <Text>{preset.emoji}</Text>
                    <Text
                      className={`text-sm font-bold ${active ? "text-on-brand" : "text-ink-soft"}`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View className="gap-2">
            <Text className="px-1 text-sm font-bold text-ink-soft">
              {t("profile.status.duration")}
            </Text>
            <ChoiceChips
              wrap
              testID="status-duration"
              label={t("profile.status.duration")}
              value={duration}
              onChange={(next) => form.setFieldValue("duration", next)}
              options={STATUS_DURATIONS.map((value) => ({
                value,
                label: t(`profile.status.durations.${value}`),
              }))}
            />
          </View>
        </FormScrollView>
      </form.AppForm>
    </Sheet>
  );
}
