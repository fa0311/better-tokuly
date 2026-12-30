import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { chat, common } from "@tokuly/api";
import { refusedBy } from "@tokuly/core/actions";
import {
  BOT_TOOL_SWITCHES,
  type BotToolSwitch,
  botAgreementPoints,
  botHint,
  enableBot,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { shownName } from "@tokuly/core/hosts";
import { Bot, MessageCircle, NotebookPen } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BotMark } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Notice } from "#/components/ui/notice";
import { Row } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useAssistSettings, useAssistSettingsChange } from "./ai-settings";
import { assistClient, chatKeys, conversationClient } from "./api";
import { putConversation } from "./conversations";
import { errorMessage } from "./errors";

/**
 * Tokuly Bot, the AI account of the server: it answers in its direct
 * conversation, and in a group when mentioned (`@tokuly_bot`). The server
 * names it in the assistant settings (`bot`, unset where it does not work);
 * every bot account carries the bot badge (`UserSummary.bot`).
 */

/** Opens the caller's conversation with the bot; resolves to it, or to `undefined` after a toast. */
export function useOpenBot(): () => Promise<chat.Conversation | undefined> {
  const queryClient = useQueryClient();
  return async () => {
    try {
      const { conversation } = await assistClient().openBotConversation({});
      if (!conversation) return undefined;
      // Enough to draw the screen at once; marked old so that opening it still asks for the extras.
      queryClient.setQueryData<chat.Conversation>(
        chatKeys.conversation(conversation.id),
        conversation,
        { updatedAt: 0 },
      );
      return conversation;
    } catch (error) {
      toast.error(errorMessage(error));
      return undefined;
    }
  };
}

const sayWhy = (error: unknown) => toast.error(errorMessage(error));

/** Who would receive what is asked, and what the yes sends. */
interface Asked {
  recipient: chat.AssistRecipient;
  send(): Promise<unknown>;
}

/**
 * Switches the bot on for the account, asking first who may receive what they ask it
 * (`question`, which the caller draws). `enable` resolves to whether it is on for them.
 */
export function useEnableBot(said?: () => void): {
  enable: () => Promise<boolean>;
  isPending: boolean;
  question: ReactNode;
} {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const [asked, setAsked] = useState<Asked | null>(null);
  const waiting = useRef<(() => void) | null>(null);
  const gone = () => {
    setAsked(null);
    waiting.current?.();
    waiting.current = null;
  };
  // Left without an answer: nothing was sent.
  useEffect(() => () => waiting.current?.(), []);
  const change = useAssistSettingsChange(
    () =>
      enableBot(
        {
          read: async () => {
            const { settings } = await assistClient().getAssistSettings({});
            queryClient.setQueryData(chatKeys.assistSettings, settings);
            return settings;
          },
          ask: (recipient, send) =>
            new Promise((resolve) => {
              waiting.current = resolve;
              setAsked({ recipient, send: () => send().catch(refusedBy(sayWhy)) });
            }),
        },
        (request) => assistClient().setBotEnabled(request),
      ),
    said,
  );
  return {
    // A failure was said already, in the question or by `useAssistSettingsChange`.
    enable: () =>
      change.mutateAsync(undefined).then(
        (answered) => answered !== undefined,
        () => false,
      ),
    isPending: change.isPending,
    question: (
      <ConfirmDialog
        open={asked !== null}
        onOpenChange={(open) => !open && gone()}
        title={t("bot.consent.title")}
        description={t("bot.consent.lead", { recipient: shownName(asked?.recipient.name ?? "") })}
        confirmLabel={t("bot.consent.agree")}
        send={async () => asked?.send()}
      >
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink-soft">
          {asked && botAgreementPoints(asked.recipient).map((key) => <li key={key}>{t(key)}</li>)}
        </ul>
      </ConfirmDialog>
    ),
  };
}

/** Opens the bot's conversation, once the account agreed to who receives what it writes there. */
function useTalkToBot(
  settings: chat.AssistSettings | undefined,
  onOpen: (conversationId: string) => void,
): { talk: () => Promise<void>; opening: boolean; question: ReactNode } {
  const openBot = useOpenBot();
  const { enable, question } = useEnableBot();
  const [opening, setOpening] = useState(false);
  return {
    talk: async () => {
      setOpening(true);
      // With no recipient there is nothing to agree to: opening it says why.
      const agreed = !settings?.recipient || settings.botRecipientAgreed || (await enable());
      const conversation = agreed ? await openBot() : undefined;
      setOpening(false);
      if (conversation) onOpen(conversation.id);
    },
    opening,
    question,
  };
}

/** "Talk to Tokuly Bot" for the new-chat dialog; nothing where the bot does not work. */
export function TalkToBotRow({ onOpen }: { onOpen(conversationId: string): void }) {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const { talk, opening, question } = useTalkToBot(settings.data, onOpen);
  const bot = settings.data?.bot;
  if (!bot || !settings.data?.botEnabled) return null;
  return (
    <>
      <Row
        card
        disabled={opening}
        onClick={() => void talk()}
        data-testid="talk-to-bot"
        leading={<Avatar user={bot} outlined />}
        title={t("bot.talk")}
        badges={<BotMark />}
        note={t("bot.talkLead")}
        leads
      />
      {question}
    </>
  );
}

/** The bot's part of the assistant settings: what it sends, the caller's switch, the way in. */
export function BotSettingsSection({
  settings,
  onOpen,
}: {
  settings: chat.AssistSettings;
  onOpen(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const { talk, opening, question } = useTalkToBot(settings, onOpen);
  const on = useEnableBot();
  const off = useAssistSettingsChange(() => assistClient().setBotEnabled({ enabled: false }));
  if (!settings.bot) return null;
  return (
    <section className="rounded-card bg-surface p-4" data-testid="bot-settings">
      <Heading level={3} icon={<Bot />}>
        {t("bot.title")}
      </Heading>
      <p className="mt-1 text-sm text-ink-soft">{t("bot.lead")}</p>
      <div className="-mx-2 mt-2">
        <SwitchRow
          label={t("bot.enabled")}
          hint={t("bot.enabledHint")}
          checked={settings.botEnabled}
          disabled={on.isPending || off.isPending}
          onChange={(enabled) => (enabled ? void on.enable() : off.mutate(undefined))}
        />
        {settings.botEnabled && settings.recipient && !settings.botRecipientAgreed && (
          <div className="flex items-center gap-3 px-2 py-2" data-testid="bot-not-agreed">
            <p className="min-w-0 flex-1 text-sm font-bold">{t("bot.notAgreedBody")}</p>
            <Button size="sm" loading={on.isPending} onClick={() => void on.enable()}>
              {t("bot.confirm")}
            </Button>
          </div>
        )}
        {/* What it may look at of what the asker can see, each with their leave (off until turned on). */}
        {BOT_TOOL_SWITCHES.map((entry) => (
          <ToolSwitch key={entry.id} settings={settings} entry={entry} />
        ))}
        <Row
          link={{ to: "/settings/chat-ai/memory" }}
          data-testid="bot-memory-link"
          leading={<NotebookPen className="size-5 shrink-0" />}
          title={t("bot.memory.title")}
          note={t("bot.memory.hint")}
          leads
        />
      </div>
      <Button
        className="mt-2"
        size="sm"
        icon={<MessageCircle className="size-4" />}
        loading={opening}
        disabled={!settings.botEnabled}
        onClick={() => void talk()}
      >
        {t("bot.talk")}
      </Button>
      {question}
      {on.question}
    </section>
  );
}

function ToolSwitch({ settings, entry }: { settings: chat.AssistSettings; entry: BotToolSwitch }) {
  const { t } = useTranslation("chat");
  const change = useAssistSettingsChange((allowed: boolean) =>
    assistClient().setBotToolAllowed({ tool: entry.tool, allowed }),
  );
  return (
    <SwitchRow
      label={t(entry.label)}
      hint={t(entry.hint)}
      checked={settings.botToolsAllowed.includes(entry.tool)}
      disabled={!settings.botEnabled || change.isPending}
      onChange={(allowed) => change.mutate(allowed)}
    />
  );
}

/** Under an answer that wrote a note about the asker, or deleted one: said to them only, with the way to the list. */
export function BotMemoryLine({ message }: { message: chat.Message }) {
  const { t } = useTranslation("chat");
  if (!message.botRemembered && !message.botForgot) return null;
  return (
    <p className="mt-1 px-1 text-xs text-ink-soft" data-testid="bot-memory-line">
      {t(message.botRemembered ? "bot.memory.remembered" : "bot.memory.forgot")}
      {" · "}
      <Link
        to="/settings/chat-ai/memory"
        className="font-bold text-brand underline-offset-2 hover:underline"
      >
        {t("bot.memory.see")}
      </Link>
    </p>
  );
}

/** Above the composer of the bot's conversation while it will not answer: the switch is off, or who receives it was not agreed to. */
export function BotOffBanner({ peer }: { peer?: common.UserSummary }) {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const { enable, isPending, question } = useEnableBot(() => say(CHAT_ANSWERS, "bot.turnedOn"));
  const data = settings.data;
  if (!data?.bot || !peer || peer.id !== data.bot.id) return null;
  const off = !data.botEnabled;
  // Without a recipient the bot itself says what to do.
  if (!off && (!data.recipient || data.botRecipientAgreed)) return null;
  return (
    <>
      <Notice
        tone="good"
        className="mx-3 mb-2"
        data-testid="bot-off"
        title={t(off ? "bot.offTitle" : "bot.notAgreedTitle")}
        action={
          <Button size="sm" loading={isPending} onClick={() => void enable()}>
            {t(off ? "bot.turnOn" : "bot.confirm")}
          </Button>
        }
      >
        {t(off ? "bot.offBody" : "bot.notAgreedBody")}
      </Notice>
      {question}
    </>
  );
}

const MENTION_HINTS = {
  botOff: "bot.mentionOff",
  assistOff: "bot.mentionAssistOff",
  notAgreed: "bot.mentionNotAgreed",
} as const;

/** Why the bot will not answer the writer's mention (`botHint`), shown only to the writer, never part of the conversation. */
export function BotMentionHint({ text, className }: { text: string; className?: string }) {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const { enable, isPending, question } = useEnableBot(() => say(CHAT_ANSWERS, "bot.turnedOn"));
  const hint = botHint(settings.data, text);
  if (!hint) return null;
  return (
    <div
      className={cn(
        "flex items-center gap-2 bg-sky/40 px-4 py-2 text-sm font-bold",
        className ?? "border-b-2 border-line",
      )}
      data-testid="bot-mention-hint"
    >
      <Bot className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">{t(MENTION_HINTS[hint])}</span>
      {hint !== "assistOff" ? (
        <Button size="sm" variant="ghost" loading={isPending} onClick={() => void enable()}>
          {t(hint === "botOff" ? "bot.turnOn" : "bot.confirm")}
        </Button>
      ) : (
        <Link
          to="/settings/chat-ai"
          className="shrink-0 text-brand underline-offset-2 hover:underline"
        >
          {t("bot.openAiSettings")}
        </Link>
      )}
      {question}
    </div>
  );
}

/** "Invite Tokuly Bot" in a group's member list, while it is not a member. */
export function InviteBotButton({
  conversationId,
  memberIds,
  onAdded,
}: {
  conversationId: string;
  memberIds: string[];
  onAdded(): void;
}) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const settings = useAssistSettings();
  const [adding, setAdding] = useState(false);
  const bot = settings.data?.bot;
  if (!bot || !settings.data?.botEnabled || memberIds.includes(bot.id)) return null;
  return (
    <Button
      size="sm"
      variant="ghost"
      icon={<Bot className="size-4" />}
      loading={adding}
      onClick={async () => {
        setAdding(true);
        try {
          const response = await conversationClient().addMembers({
            conversationId,
            userIds: [bot.id],
          });
          if (response.conversation) putConversation(queryClient, response.conversation);
          say(CHAT_ANSWERS, "bot.invited");
          onAdded();
        } catch (error) {
          toast.error(errorMessage(error));
        } finally {
          setAdding(false);
        }
      }}
    >
      {t("bot.invite")}
    </Button>
  );
}
