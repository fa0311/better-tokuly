import { useQueryClient } from "@tanstack/react-query";
import { chatKeys, consentStorageKey } from "@tokuly/core/chat";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { currentAccount, isActive } from "#/features/session/account";
import { readKeptAgreements, writeKeptAgreements } from "#/features/session/kept";
import { errorMessage } from "#/lib/errors";
import { assistClient } from "./ai-settings";

/** The services the account agreed to on this device (`consentStorageKey`), out of its kept file. */
async function agreements(sessionId: string): Promise<string[]> {
  try {
    const kept: unknown = JSON.parse((await readKeptAgreements(sessionId)) ?? "[]");
    return Array.isArray(kept) ? kept.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

/**
 * Whether the account agreed to who would receive its text now; asks nothing. For what is sent
 * again without a tap (`TranslationBlock`): the recipient may be another one since the tap.
 */
export async function stillAgreed(): Promise<boolean> {
  const account = currentAccount();
  if (!account) return false;
  const { settings } = await assistClient().getAssistSettings({});
  const key = consentStorageKey(settings);
  const agreed = await agreements(account.sessionId);
  return isActive(account) && key !== "" && agreed.includes(key);
}

/**
 * Asks whether text may go to the AI service, the first time for each service: the question
 * names who receives it and what each use sends. The answer (`true`: go on) is the account's
 * own and is remembered on this device. Who receives it is asked of the server each time: the
 * operator or another device may have changed it since the settings were read.
 */
export function useAssistConsent(): () => Promise<boolean> {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  return async () => {
    const account = currentAccount();
    if (!account) return false;
    try {
      const { settings } = await assistClient().getAssistSettings({});
      if (!isActive(account)) return false;
      queryClient.setQueryData(chatKeys.assistSettings, settings);
      const key = consentStorageKey(settings);
      if (!settings || !key) {
        toast.error(t("aiSettings.nowNothing"));
        void queryClient.invalidateQueries({ queryKey: chatKeys.capabilities });
        return false;
      }
      const agreed = await agreements(account.sessionId);
      if (agreed.includes(key)) return isActive(account);
      const yes = await confirm({
        title: t("assist.consent.title"),
        description: t("assist.consent.lead", { recipient: settings.effectiveRecipient }),
        points: [
          t("assist.consent.rewrite"),
          t("assist.consent.suggest"),
          t("assist.consent.translate"),
        ],
        confirmLabel: t("assist.consent.agree"),
      });
      if (!yes || !isActive(account)) return false;
      writeKeptAgreements(account.sessionId, JSON.stringify([...agreed, key]));
      return true;
    } catch (error) {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "chat" }));
      return false;
    }
  };
}
