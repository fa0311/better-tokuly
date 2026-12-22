import { chat } from "@tokuly/api";

/**
 * The AI writing assistant (rewrite a draft, reply ideas, translate a message) sends text to an
 * outside AI service, so each app asks once before anything leaves, naming who receives it.
 */

const CONSENT_KEY = "tokuly.chat.assistConsent";

/**
 * Where the agreement to the assistant's terms is remembered: per provider
 * and per actual recipient (the company, or the host its base URL points
 * at), so that a change of either asks again. Empty when nothing would
 * receive the text.
 */
export function consentStorageKey(
  settings: Pick<chat.AssistSettings, "effectiveProvider" | "effectiveRecipient"> | undefined,
): string {
  if (!settings?.effectiveProvider || !settings.effectiveRecipient) return "";
  return `${CONSENT_KEY}:${settings.effectiveProvider}:${settings.effectiveRecipient.toLowerCase()}`;
}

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
