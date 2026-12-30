import { chat } from "@tokuly/api";
import { isNotAgreed } from "./assist";

/** Whether `text` mentions `@handle` as a word (not `@handle2`, not `mail@handle`). */
export function mentionsBot(text: string, handle: string): boolean {
  const escaped = handle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\w@])@${escaped}(?![\\w-])`, "i").test(text);
}

/**
 * Why Tokuly Bot will not answer what the writer is typing in a group or a note, if
 * it will not: their own bot switch, or their AI assistant, is off, or they
 * did not agree to who would receive it (`enableBot` asks). The bot
 * stays silent then, so that nobody else learns about their settings; the
 * writer's own app tells them instead.
 */
export function botHint(
  settings: chat.AssistSettings | undefined,
  text: string,
): "botOff" | "assistOff" | "notAgreed" | null {
  if (!settings?.bot || !mentionsBot(text, settings.bot.handle)) return null;
  if (!settings.botEnabled) return "botOff";
  if (!settings.recipient) return "assistOff";
  if (!settings.botRecipientAgreed) return "notAgreed";
  return null;
}

/**
 * The wording of the question (`chat:bot.consent`, `botAgreementPoints`), kept by the server with
 * each agreement. Raised, here and in the server (`BOT_AGREEMENT_WORDING`,
 * `backend/crates/chat/src/assist/settings.rs`), when it comes to name something more that is sent.
 */
const BOT_AGREEMENT_WORDING = 7;

/** How often one tap is tried while the recipient keeps changing. */
const TRIES = 3;

/** How an app reads the settings and asks. */
export interface BotAgreementHost {
  /** The settings, asked of the server (never a cached answer). */
  read(): Promise<chat.AssistSettings | undefined>;
  /**
   * Asks the person whether what they ask the bot may go there (`botAgreementPoints`), with `send` as what
   * the yes sends. Resolves once the question has gone. A refusal is said there: `send` rejects with it.
   */
  ask(recipient: chat.AssistRecipient, send: () => Promise<unknown>): Promise<void>;
}

/**
 * Switches Tokuly Bot on for the account, with its agreement to who receives what it asks the
 * bot: the server keeps it with the account and sends nothing without it, so it is asked for once
 * per recipient, whatever the device. `enable` makes the request. Asked again when the recipient
 * changed meanwhile; `undefined`: they did not agree, and nothing was changed. Nobody would
 * receive it now (the assistant is off): only the switch.
 */
export async function enableBot<T>(
  host: BotAgreementHost,
  enable: (request: {
    enabled: true;
    agreedRecipient?: chat.AssistRecipient;
    agreedWording?: number;
  }) => Promise<T>,
): Promise<T | undefined> {
  for (let tried = 1; ; tried++) {
    const settings = await host.read();
    const recipient = settings?.recipient;
    const agreed: { sending?: Promise<void>; answer?: { of: T }; moved?: boolean } = {};
    const keep = async () => {
      try {
        const of = await enable({
          enabled: true,
          ...(recipient && { agreedRecipient: recipient, agreedWording: BOT_AGREEMENT_WORDING }),
        });
        agreed.answer = { of };
      } catch (error) {
        // Asked again below, for the new one: this question is over.
        if (!isNotAgreed(error) || tried === TRIES) throw error;
        agreed.moved = true;
      }
    };
    const send = () => {
      agreed.sending = keep();
      return agreed.sending;
    };
    if (recipient && !settings.botRecipientAgreed) {
      await host.ask(recipient, send);
      // The place it was asked in can go before the answer is in; a refusal was said there.
      await agreed.sending?.catch(() => undefined);
    } else await send();
    if (agreed.answer) return agreed.answer.of;
    if (!agreed.moved) return undefined;
  }
}

/** What the question says is sent, one line each (`chat:<key>`), under who receives it. */
export const botAgreementPoints = (recipient: chat.AssistRecipient) =>
  [
    "bot.consent.conversation",
    "bot.consent.notes",
    "bot.consent.summary",
    "bot.consent.pictures",
    "bot.consent.plans",
    "bot.consent.timetable",
    "bot.consent.map",
    "bot.consent.memory",
    ...(recipient.ownKey ? (["assist.consent.ownKey"] as const) : []),
    "bot.consent.takeBack",
  ] as const;

/**
 * What the person can let the bot look at, and remember (`SetBotToolAllowed`), in the order of the settings: each
 * a switch of its own, off until they turn it on, with its words (`chat:<label>`, `chat:<hint>`).
 */
export const BOT_TOOL_SWITCHES = [
  { id: "plans", tool: chat.BotTool.PLANS, label: "bot.plansTool", hint: "bot.plansToolHint" },
  {
    id: "timetable",
    tool: chat.BotTool.TIMETABLE,
    label: "bot.timetableTool",
    hint: "bot.timetableToolHint",
  },
  { id: "map", tool: chat.BotTool.MAP, label: "bot.mapTool", hint: "bot.mapToolHint" },
  { id: "memory", tool: chat.BotTool.MEMORY, label: "bot.memoryTool", hint: "bot.memoryToolHint" },
] as const;

export type BotToolSwitch = (typeof BOT_TOOL_SWITCHES)[number];
