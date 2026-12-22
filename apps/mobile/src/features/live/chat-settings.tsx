import { live } from "@tokuly/api";
import { CHAT_AUDIENCES, SLOW_MODES } from "@tokuly/core/live";
import { useTranslation } from "react-i18next";
import { SelectField, SwitchRow } from "#/components/form-rows";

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
