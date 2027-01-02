import { equals, fromJson, type JsonValue, toJson } from "@bufbuild/protobuf";
import { answerLimitMs, chat, errorReason } from "@tokuly/api";
import type { ClientSource } from "../query";
import { chatKeys } from "./keys";

/**
 * The AI writing assistant (rewrite a draft, reply ideas, translate a message) sends text to an
 * outside AI service, so each app asks once before anything leaves, naming who receives it.
 *
 * What is agreed to is the server's own answer, `AssistSettings.recipient`: it is shown in the
 * question, kept on the device and named in every request as it was received. The server sends
 * nothing when the text would go to any other recipient, so no app compares it with settings
 * that may be old: it names what was agreed, and asks when the server says that is not enough.
 */

/** The server refused: the text would go to a recipient that was not agreed to. Nothing was sent. */
const NOT_AGREED = "AI_RECIPIENT_NOT_AGREED";
/** How often one use is tried while the recipient keeps changing. */
const TRIES = 3;

/** How an app reads the recipient, keeps the agreements and asks. */
export interface AgreementHost {
  /** Who would receive the text now, asked of the server (never a cached answer); undefined: nobody. */
  read(): Promise<chat.AssistRecipient | undefined>;
  /** What `keep` was last given. */
  kept(): Promise<string | null> | string | null;
  keep(agreements: string): void;
  /** Asks the person whether their text may go there. */
  ask(recipient: chat.AssistRecipient): Promise<boolean>;
  /** Nothing would receive the text (switched off, no usable provider): says so. */
  nobody(): void;
}

/** The recipients agreed to, the one last used first. */
function agreementsOf(kept: string | null): chat.AssistRecipient[] {
  try {
    const list: unknown = JSON.parse(kept ?? "[]");
    if (!Array.isArray(list)) return [];
    return list.flatMap((item: JsonValue) => {
      try {
        const recipient = fromJson(chat.AssistRecipientSchema, item);
        return recipient.name ? [recipient] : [];
      } catch {
        // Kept by a version that wrote something else: asked again.
        return [];
      }
    });
  } catch {
    return [];
  }
}

const same = (a: chat.AssistRecipient, b: chat.AssistRecipient) =>
  equals(chat.AssistRecipientSchema, a, b);

/** `kept` with `recipient` agreed to and used last. */
export function withAgreementTo(kept: string | null, recipient: chat.AssistRecipient): string {
  const others = agreementsOf(kept).filter((other) => !same(other, recipient));
  return JSON.stringify(
    [recipient, ...others].map((item) => toJson(chat.AssistRecipientSchema, item)),
  );
}

/**
 * One use of the assistant: `send` makes the request, naming the recipient it is given
 * (`agreedRecipient`). The person is asked first when they agreed to nobody yet, and again when
 * the server refuses because the text would go elsewhere by now. `undefined`: they did not
 * agree, or nobody would receive it, and nothing was sent.
 */
export async function withAgreement<T>(
  host: AgreementHost,
  send: (agreedRecipient: chat.AssistRecipient) => Promise<T>,
): Promise<T | undefined> {
  let agreed = agreementsOf(await host.kept())[0];
  for (let tried = 1; ; tried++) {
    if (!agreed) {
      const now = await host.read();
      if (!now) {
        host.nobody();
        return undefined;
      }
      const before = agreementsOf(await host.kept()).some((one) => same(one, now));
      if (!before && !(await host.ask(now))) return undefined;
      host.keep(withAgreementTo(await host.kept(), now));
      agreed = now;
    }
    try {
      return await send(agreed);
    } catch (error) {
      if (!isNotAgreed(error) || tried === TRIES) throw error;
      agreed = undefined;
    }
  }
}

/** What was asked for earlier would go to a recipient nobody agreed to, so it was not sent again. */
export class NotAgreed extends Error {}

/** Whether `error` says that nothing was sent because its recipient was not agreed to. */
export const isNotAgreed = (error: unknown): boolean =>
  error instanceof NotAgreed || errorReason(error) === NOT_AGREED;

/**
 * A request repeated without a tap (an edited message under its shown translation): sent only
 * to a recipient the person agreed to, and otherwise `NotAgreed` is thrown instead of asking.
 */
export async function repeatAgreed<T>(
  host: Pick<AgreementHost, "read" | "kept" | "keep">,
  send: (agreedRecipient: chat.AssistRecipient) => Promise<T>,
): Promise<T> {
  const answer = await withAgreement<{ value: T }>(
    { ...host, ask: async () => false, nobody: () => {} },
    async (agreed) => ({ value: await send(agreed) }),
  );
  if (!answer) throw new NotAgreed();
  return answer.value;
}

/** What the question says is sent, one line each (`chat:<key>`), under who receives it. */
export const agreementPoints = (recipient: chat.AssistRecipient) =>
  [
    "assist.consent.rewrite",
    "assist.consent.suggest",
    "assist.consent.translate",
    ...(recipient.ownKey ? (["assist.consent.ownKey"] as const) : []),
  ] as const;

/** A message in another language: what it is kept under, asked for once. */
export const translationQuery = (message: chat.Message, language: string) => ({
  queryKey: chatKeys.translation(message, language),
  meta: { limitMs: answerLimitMs(chat.AssistService.method.translateMessage) },
  staleTime: Number.POSITIVE_INFINITY,
  retry: false,
});

/** Translates a message once it is known who receives it (`withAgreement`, `repeatAgreed`). */
export const translate =
  (
    client: ClientSource<typeof chat.AssistService>,
    message: chat.Message,
    targetLanguage: string,
  ) =>
  (agreedRecipient: chat.AssistRecipient) =>
    client().translateMessage({ messageId: message.id, targetLanguage, agreedRecipient });

/** The tones a draft can be rewritten in, in the order they are offered; `key` names the string (`chat:assist.tone.<key>`). */
export const REWRITE_TONES = [
  { tone: chat.RewriteTone.CASUAL, key: "casual" },
  { tone: chat.RewriteTone.POLITE, key: "polite" },
  { tone: chat.RewriteTone.CUTE, key: "cute" },
  { tone: chat.RewriteTone.FUNNY, key: "funny" },
  { tone: chat.RewriteTone.COOL, key: "cool" },
  { tone: chat.RewriteTone.EXCITED, key: "excited" },
  { tone: chat.RewriteTone.SHORTER, key: "shorter" },
  { tone: chat.RewriteTone.KANSAI, key: "kansai" },
] as const;
