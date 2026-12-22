import { useTranslation } from "react-i18next";
import { SwitchRow } from "#/components/form-rows";
import { assistClient, useAssistSettings, useAssistSettingsChange } from "./ai-settings";

/**
 * 「AI に自分のメッセージを使ってもいい」, a row of the privacy settings: whether the people one chats
 * with may have one's messages sent to an AI service (their reply ideas and translations).
 */
export function AiMessageConsentSwitch() {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const change = useAssistSettingsChange((allow: boolean) =>
    assistClient().setAiMessageConsent({ allow }),
  );
  const data = settings.data;
  if (!data) return null;
  return (
    <SwitchRow
      testID="privacy-ai-messages"
      label={t("aiConsent.label")}
      hint={
        data.allowMessageUseIsDefault
          ? `${t("aiConsent.hint")} ${t("aiConsent.defaultNote")}`
          : t("aiConsent.hint")
      }
      value={change.isPending ? change.variables : data.allowMessageUse}
      disabled={change.isPending}
      onChange={(allow) => change.mutate(allow)}
    />
  );
}
