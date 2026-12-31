import { useQueryClient } from "@tanstack/react-query";
import { errorReason, type live, toMillis } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { formatDate } from "@tokuly/core/format";
import { CHAT_MAX_LENGTH, chatBlockReason, slowModeWait } from "@tokuly/core/live";
import { Hourglass } from "lucide-react-native";
import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { MessageComposer, useComposerField } from "#/components/message";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { chatClient } from "./data";
import { liveChats } from "./room";

export interface ComposerHandle {
  /** Puts text (a mention) at the start of the field and focuses it. */
  insert(text: string): void;
  focus(): void;
}

/**
 * Where a viewer writes into the live chat: words, a stamp, a gift. It
 * says why when writing is not possible (a timeout, a chat for subscribers
 * only) and counts slow mode down. The line goes out with the client of
 * the account that pressed send.
 */
export function ChatComposer({
  stream,
  onGift,
  ref,
}: {
  stream: live.Stream;
  /** Opens the gift sheet; left out where gifts cannot be sent. */
  onGift?(): void;
  ref?: Ref<ComposerHandle>;
}) {
  const { t, i18n } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [sending, setSending] = useState(false);
  /** A line on its way: a second press in the same frame (before `sending` shows) sends nothing. */
  const inFlight = useRef(false);
  /** When the last line went out, for slow mode. */
  const [sentAt, setSentAt] = useState<number | null>(null);
  const now = useNow(1000);
  const streamId = stream.summary?.id ?? "";
  const field = useComposerField({ draft: draftKey.live(streamId) });
  const viewer = stream.viewer;
  const exempt = Boolean(viewer?.isModerator);
  const slowSeconds = stream.chat?.slowModeSeconds ?? 0;
  const wait = exempt ? 0 : slowModeWait(slowSeconds, sentAt, now);
  const blocked = chatBlockReason(viewer, now);

  useImperativeHandle(ref, () => ({
    insert(mention) {
      if (!field.text.startsWith(mention)) field.put(mention + field.text);
      field.focus();
    },
    focus: () => field.focus(),
  }));

  useEffect(() => {
    if (blocked) field.put("");
  }, [blocked]);

  if (blocked) {
    const until = viewer?.chatBlockedUntil ? toMillis(viewer.chatBlockedUntil) : undefined;
    return (
      <Text
        testID="chat-blocked"
        className="mx-3 mb-3 rounded-2xl bg-surface-2 px-4 py-3 text-center text-sm font-bold text-ink-soft"
      >
        {blocked === "CHAT_TIMED_OUT" && until
          ? t("chat.blocked.CHAT_TIMED_OUT", {
              time: formatDate(i18n.language, until, "time"),
            })
          : t(`chat.blocked.${blocked}`, { defaultValue: t("chat.blocked.other") })}
      </Text>
    );
  }

  const trimmed = field.text.trim();
  const canSend = trimmed.length > 0 && wait === 0;
  /** Sends what is written, or a stamp the moment it is picked. */
  const send = async (message: { text: string } | { stampId: string }) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    try {
      const answer = await asAccount(() =>
        chatClient().sendChatMessage({ streamId, text: "", stampId: "", ...message }),
      );
      if (!answer) return;
      setSentAt(Date.now());
      if ("text" in message) field.sent();
      if (answer.message) liveChats.addOwn(queryClient, answer.message);
    } catch (error) {
      // The server's clock decides: wait the whole interval again.
      if (errorReason(error) === "SLOW_MODE") setSentAt(Date.now());
      toast.error(errorMessage(error, { namespace: "live" }));
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  return (
    <MessageComposer
      field={field}
      label={t("chat.inputLabel")}
      placeholder={
        slowSeconds && !exempt
          ? t("chat.placeholderSlow", { count: slowSeconds })
          : t("chat.placeholder")
      }
      sendLabel={t("chat.send")}
      max={CHAT_MAX_LENGTH}
      inputMax={CHAT_MAX_LENGTH}
      singleLine
      stamp={
        stream.chat?.stampsEnabled
          ? {
              onPick: (stamp) => void send({ stampId: stamp.id }),
              disabled: wait > 0 || sending,
            }
          : undefined
      }
      coins={onGift && { label: t("gift.open"), onOpen: onGift }}
      above={
        wait > 0 && (
          <View testID="slow-mode-wait" className="flex-row items-center gap-1.5 px-1">
            <Hourglass size={13} color={colors["ink-soft"]} />
            <Text className="text-xs font-bold text-ink-soft">
              {t("chat.slowWait", { count: wait })}
            </Text>
          </View>
        )
      }
      canSend={canSend}
      sending={sending}
      onSend={() => void send({ text: trimmed })}
    />
  );
}
