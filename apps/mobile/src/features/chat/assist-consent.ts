import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  type AgreementHost,
  agreementPoints,
  chatKeys,
  NotAgreed,
  repeatAgreed,
  withAgreement,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { shownName } from "@tokuly/core/hosts";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { readKeptAgreements, writeKeptAgreements } from "#/features/session/kept";
import { say } from "#/lib/say";
import { assistClient } from "./ai-settings";

/** How `account` reads who receives its text, keeps its agreements on this device and is asked. */
function agreementHost(
  account: Account,
  queryClient: QueryClient,
  t: TFunction<"chat">,
): AgreementHost {
  return {
    read: async () => {
      if (!isActive(account)) return undefined;
      const { settings } = await assistClient().getAssistSettings({});
      if (!isActive(account)) return undefined;
      queryClient.setQueryData(chatKeys.assistSettings, settings);
      return settings?.recipient;
    },
    kept: () => readKeptAgreements(account.sessionId),
    keep: (agreements) => writeKeptAgreements(account.sessionId, agreements),
    ask: async (recipient) => {
      const yes = await confirm({
        title: t("assist.consent.title"),
        description: t("assist.consent.lead", { recipient: shownName(recipient.name) }),
        points: agreementPoints(recipient).map((key) => t(key)),
        confirmLabel: t("assist.consent.agree"),
      });
      return yes && isActive(account);
    },
    nobody: () => {
      if (!isActive(account)) return;
      say(CHAT_ANSWERS, "aiSettings.nowNothing");
      void queryClient.invalidateQueries({ queryKey: chatKeys.capabilities });
    },
  };
}

type Send<T> = (agreedRecipient: chat.AssistRecipient) => Promise<T>;

/**
 * The account's agreement to who receives its text (`withAgreement` of `@tokuly/core/chat`),
 * remembered on this device per recipient. Every request of the assistant goes through it:
 *
 * - `use`: for a tap. Asks when it has to; `undefined`: nothing was sent, or another account
 *   took over since.
 * - `repeat`: for what is sent again without a tap. Never asks: `NotAgreed` is thrown instead.
 */
export function useAssistAgreement() {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  return {
    use: <T>(send: Send<T>): Promise<T | undefined> =>
      asAccount((account) =>
        withAgreement<T | undefined>(agreementHost(account, queryClient, t), async (agreed) =>
          isActive(account) ? send(agreed) : undefined,
        ),
      ),
    repeat: async <T>(send: Send<T>): Promise<T> => {
      const account = currentAccount();
      if (!account) throw new NotAgreed();
      return repeatAgreed(agreementHost(account, queryClient, t), async (agreed) => {
        if (!isActive(account)) throw new NotAgreed();
        return send(agreed);
      });
    },
  };
}
