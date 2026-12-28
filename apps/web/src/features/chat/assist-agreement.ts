import type { QueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import { type AgreementHost, NotAgreed, repeatAgreed, withAgreement } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { create } from "zustand";
import { say } from "#/lib/say";
import { useSessionStore } from "#/stores/session";
import { assistClient, chatKeys } from "./api";

/**
 * The agreement to who receives the text of the AI writing assistant (`withAgreement` of
 * `@tokuly/core/chat`), and what the assistant shows. The agreements are kept in this browser
 * per account: another account of the browser is asked itself, and signing out removes them.
 */
const AGREEMENTS_PREFIX = "tokuly.chat.assistAgreements.";

interface AssistStore {
  /** Who is being asked about now (`<AssistConsent>`), and what waits for the answer. */
  question: { recipient: chat.AssistRecipient; answer(yes: boolean): void } | null;
  /** Messages whose translation is shown. */
  translated: Record<string, true>;
  /** Conversations for which reply ideas were asked: conversation → the message count they were asked at. */
  suggesting: Record<string, string>;
}

export const useAssist = create<AssistStore>(() => ({
  question: null,
  translated: {},
  suggesting: {},
}));

export function answerQuestion(yes: boolean): void {
  const { question } = useAssist.getState();
  useAssist.setState({ question: null });
  question?.answer(yes);
}

/** Signing out: nothing asked for by the account is answered or sent again for the next one. */
export function forgetAssist(): void {
  answerQuestion(false);
  useAssist.setState({ translated: {}, suggesting: {} });
}

function signedInId(): string | undefined {
  const { state } = useSessionStore.getState();
  return state.status === "signedIn" ? state.me.user?.id : undefined;
}

/** How the account `userId` reads who receives its text, keeps its agreements and is asked. */
function agreementHost(userId: string, queryClient: QueryClient): AgreementHost {
  const key = AGREEMENTS_PREFIX + userId;
  const isActive = () => signedInId() === userId;
  return {
    read: async () => {
      if (!isActive()) return undefined;
      const { settings } = await assistClient().getAssistSettings({});
      if (!isActive()) return undefined;
      queryClient.setQueryData(chatKeys.assistSettings, settings);
      return settings?.recipient;
    },
    kept: () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    keep: (agreements) => {
      if (!isActive()) return;
      try {
        window.localStorage.setItem(key, agreements);
      } catch {
        // Without storage the question simply comes again next time.
      }
    },
    ask: async (recipient) => {
      const yes = await new Promise<boolean>((answer) => {
        // One question at a time: the newest is what the person just asked for.
        answerQuestion(false);
        useAssist.setState({ question: { recipient, answer } });
      });
      return yes && isActive();
    },
    nobody: () => {
      if (!isActive()) return;
      say(CHAT_ANSWERS, "aiSettings.nowNothing");
      void queryClient.invalidateQueries({ queryKey: chatKeys.capabilities });
    },
  };
}

type Send<T> = (agreedRecipient: chat.AssistRecipient) => Promise<T>;

/**
 * A request the person tapped for. Asks when it has to; `undefined`: nothing was sent, for want
 * of an agreement or because the account is no longer the one signed in.
 */
export async function sendAgreed<T>(
  queryClient: QueryClient,
  send: Send<T>,
): Promise<T | undefined> {
  const userId = signedInId();
  if (!userId) return undefined;
  return withAgreement<T | undefined>(agreementHost(userId, queryClient), async (agreed) =>
    signedInId() === userId ? send(agreed) : undefined,
  );
}

/** A request made again without a tap. Never asks: `NotAgreed` is thrown instead. */
export async function resendAgreed<T>(queryClient: QueryClient, send: Send<T>): Promise<T> {
  const userId = signedInId();
  if (!userId) throw new NotAgreed();
  return repeatAgreed(agreementHost(userId, queryClient), async (agreed) => {
    if (signedInId() !== userId) throw new NotAgreed();
    return send(agreed);
  });
}
