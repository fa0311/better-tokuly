import { useMutation, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { CHAT_AUDIENCES, patchStream, SLOW_MODES } from "@tokuly/core/live";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "#/components/button";
import { Dialog } from "#/components/dialog";
import { CheckRow, SelectInput } from "#/components/fields";
import { chatClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

const { ChatAudience, LinkPolicy } = live;

/** Changes the rules of a stream's chat, which the server takes whole. The streamer's alone. */
export function useSaveChatSettings(streamId: string, onSaved?: () => void) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (chat: live.ChatSettings) => chatClient().updateChatSettings({ streamId, chat }),
    onSuccess: ({ chat }) => {
      if (chat) patchStream(queryClient, streamId, (page) => ({ ...page, chat }));
      toast.success(t("chatSettings.saved"));
      onSaved?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}

/** The slow modes to choose from; one set elsewhere to another length is among them. */
export function useSlowModes(current: number): { value: string; label: string }[] {
  const { t } = useTranslation("live");
  const known = SLOW_MODES.some((mode) => mode.seconds === current);
  return [
    ...(known
      ? []
      : [{ value: String(current), label: t("chatSettings.slow.custom", { count: current }) }]),
    ...SLOW_MODES.map((mode) => ({
      value: String(mode.seconds),
      label: t(`chatSettings.slow.${mode.key}`),
    })),
  ];
}

/** Every rule of a stream's chat, as on the web: open or closed, who writes, how often, links, stamps. */
export function ChatSettingsDialog({
  streamId,
  chat,
  open,
  onClose,
}: {
  streamId: string;
  chat: live.ChatSettings;
  open: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("live");
  return (
    <Dialog open={open} onClose={onClose} title={t("chatSettings.title")}>
      {/* The dialog mounts it per opening: it starts from the rules as they are now. */}
      <SettingsForm streamId={streamId} chat={chat} onDone={onClose} />
    </Dialog>
  );
}

function SettingsForm({
  streamId,
  chat,
  onDone,
}: {
  streamId: string;
  chat: live.ChatSettings;
  onDone(): void;
}) {
  const { t } = useTranslation("live");
  const [changes, setChanges] = useState<Partial<live.ChatSettings>>({});
  const value = { ...chat, ...changes };
  const set = (patch: Partial<live.ChatSettings>) => setChanges((now) => ({ ...now, ...patch }));
  const save = useSaveChatSettings(streamId, onDone);
  const slowModes = useSlowModes(value.slowModeSeconds);
  const audience = CHAT_AUDIENCES.find(
    (candidate) => candidate.value === (value.audience || ChatAudience.EVERYONE),
  );
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(value);
      }}
      data-testid="chat-settings"
    >
      <CheckRow
        label={t("chatSettings.enabled")}
        hint={t("chatSettings.enabledHint")}
        checked={value.enabled}
        onChange={(enabled) => set({ enabled })}
      />
      <SelectInput
        label={t("chatSettings.audience")}
        hint={audience && t(`chatSettings.audiences.${audience.key}Hint`)}
        value={String(audience?.value)}
        onChange={(next) => set({ audience: Number(next) as live.ChatAudience })}
        options={CHAT_AUDIENCES.map(({ value: option, key }) => ({
          value: String(option),
          label: t(`chatSettings.audiences.${key}`),
        }))}
      />
      <SelectInput
        label={t("chatSettings.slowMode")}
        hint={t("chatSettings.slowModeHint")}
        value={String(value.slowModeSeconds)}
        onChange={(seconds) => set({ slowModeSeconds: Number(seconds) })}
        options={slowModes}
      />
      <CheckRow
        label={t("chatSettings.links")}
        hint={t("chatSettings.linksHint")}
        checked={value.linkPolicy !== LinkPolicy.BLOCK}
        onChange={(allowed) => set({ linkPolicy: allowed ? LinkPolicy.ALLOW : LinkPolicy.BLOCK })}
      />
      <CheckRow
        label={t("chatSettings.stamps")}
        checked={value.stampsEnabled}
        onChange={(stampsEnabled) => set({ stampsEnabled })}
      />
      <footer className="flex justify-end">
        <Button type="submit" loading={save.isPending} disabled={Object.keys(changes).length === 0}>
          {t("common:actions.save")}
        </Button>
      </footer>
    </form>
  );
}
