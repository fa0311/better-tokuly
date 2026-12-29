import { useMutation, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { CHAT_AUDIENCES, defaultChatSettings, patchStream, SLOW_MODES } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text } from "react-native";
import { Button } from "#/components/button";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/row";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { chatClient } from "./data";

const { ChatAudience, LinkPolicy } = live;

/** The chat's rules as rows of a `Section`: on or off, who writes, slow mode, links, stamps. */
export function ChatSettingsFields({
  value,
  onChange,
}: {
  value: live.ChatSettings;
  onChange(next: live.ChatSettings): void;
}) {
  const { t } = useTranslation("live");
  const set = (patch: Partial<live.ChatSettings>) => onChange({ ...value, ...patch });
  const slow = SLOW_MODES.map((mode) => ({
    value: String(mode.seconds),
    label: t(`chatSettings.slow.${mode.key}`),
  }));
  const current = String(value.slowModeSeconds);
  return (
    <>
      <SwitchRow
        testID="chat-enabled"
        label={t("chatSettings.enabled")}
        hint={t("chatSettings.enabledHint")}
        value={value.enabled}
        onChange={(enabled) => set({ enabled })}
      />
      <SelectField
        testID="chat-audience"
        label={t("chatSettings.audience")}
        value={String(value.audience || ChatAudience.EVERYONE)}
        onChange={(next) => set({ audience: Number(next) as live.ChatAudience })}
        options={CHAT_AUDIENCES.map((audience) => ({
          value: String(audience.value),
          label: t(`chatSettings.audiences.${audience.key}`),
          hint: t(`chatSettings.audiences.${audience.key}Hint`),
        }))}
      />
      <SelectField
        testID="chat-slow"
        label={t("chatSettings.slowMode")}
        hint={t("chatSettings.slowModeHint")}
        value={current}
        onChange={(next) => set({ slowModeSeconds: Number(next) })}
        options={
          slow.some((mode) => mode.value === current)
            ? slow
            : [
                ...slow,
                {
                  value: current,
                  label: t("chatSettings.slow.custom", { count: value.slowModeSeconds }),
                },
              ]
        }
      />
      <SwitchRow
        testID="chat-links"
        label={t("chatSettings.links")}
        hint={t("chatSettings.linksHint")}
        value={value.linkPolicy !== LinkPolicy.BLOCK}
        onChange={(allowed) => set({ linkPolicy: allowed ? LinkPolicy.ALLOW : LinkPolicy.BLOCK })}
      />
      <SwitchRow
        testID="chat-stamps"
        label={t("chatSettings.stamps")}
        value={value.stampsEnabled}
        onChange={(stampsEnabled) => set({ stampsEnabled })}
      />
    </>
  );
}

/** Changes the chat rules of a stream that is announced or running. The streamer's alone. */
export function ChatSettingsSheet({ stream, onClose }: { stream: live.Stream; onClose(): void }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const streamId = stream.summary?.id ?? "";
  const [draft, setDraft] = useState<live.ChatSettings | null>(null);
  const value = draft ?? stream.chat ?? defaultChatSettings();
  const save = useMutation({
    mutationFn: () => asAccount(() => chatClient().updateChatSettings({ streamId, chat: value })),
    onSuccess: (answer) => {
      onClose();
      if (!answer) return;
      const { chat } = answer;
      if (chat) patchStream(queryClient, streamId, (current) => ({ ...current, chat }));
      say(LIVE_ANSWERS, "chatSettings.saved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  return (
    <Sheet visible onClose={onClose} dismissible={!save.isPending} testID="chat-settings-sheet">
      <ScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {t("chatSettings.title")}
        </Text>
        <Section>
          <ChatSettingsFields value={value} onChange={setDraft} />
        </Section>
        <Button
          testID="chat-settings-save"
          block
          loading={save.isPending}
          disabled={draft === null}
          onPress={() => save.mutate()}
        >
          {t("common:actions.save")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}
