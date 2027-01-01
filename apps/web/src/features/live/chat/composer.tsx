import { useMutation, useQueryClient } from "@tanstack/react-query";
import { errorReason, type live, toMillis } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { formatDate } from "@tokuly/core/format";
import { CHAT_MAX_LENGTH, slowModeWait } from "@tokuly/core/live";
import { Hourglass } from "lucide-react";
import {
  type Ref,
  type SyntheticEvent,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { MessageComposer, useComposerField } from "#/components/message";
import { recordEmojiUse, shortcodesIn } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { askToSignUp } from "#/stores/guest-prompt";
import { useGuest } from "#/stores/session";
import { chatClient } from "../api";
import { addOwnMessage } from "../room";

export interface ComposerHandle {
  /** Puts text (a mention) at the start of the field and focuses it. */
  insert(text: string): void;
}

/**
 * Where a member writes into the live chat: text with emoji suggestions, a
 * stamp, a gift. It says why when writing is not possible (a timeout, a chat
 * for subscribers only) and counts slow mode down. A guest reads the chat;
 * writing, a stamp or a gift asks to sign up before anything opens or is sent.
 */
export function ChatComposer({
  stream,
  onGift,
  ref,
}: {
  stream: live.Stream;
  /** Opens the gift dialog; left out where gifts cannot be sent. */
  onGift?(): void;
  ref?: Ref<ComposerHandle>;
}) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const guest = useGuest();
  /** When the last message went out, for slow mode. */
  const [sentAt, setSentAt] = useState<number | null>(null);
  const inFlight = useRef(false);
  const now = useNow(1000);
  const streamId = stream.summary?.id ?? "";
  const field = useComposerField({ draft: draftKey.live(streamId) });
  const viewer = stream.viewer;
  const exempt = Boolean(viewer?.isModerator);
  const wait = exempt ? 0 : slowModeWait(stream.chat?.slowModeSeconds ?? 0, sentAt, now);

  useImperativeHandle(ref, () => ({
    insert(mention) {
      if (!field.text.startsWith(mention)) field.put(mention + field.text);
      field.focus();
    },
  }));

  const send = useMutation({
    mutationFn: async (payload: { text: string } | { stampId: string }) => {
      const answer = await chatClient().sendChatMessage({
        streamId,
        text: "",
        stampId: "",
        ...payload,
      });
      if ("text" in payload) field.sent();
      return answer;
    },
    onSuccess: ({ message }, payload) => {
      setSentAt(Date.now());
      if ("text" in payload) recordEmojiUse(shortcodesIn(payload.text));
      if (message) addOwnMessage(queryClient, message);
    },
    onError: (error) => {
      // The server's clock decides: wait the whole interval again.
      if (errorReason(error) === "SLOW_MODE") setSentAt(Date.now());
      toast.error(errorMessage(error, { namespace: "live" }));
    },
  });

  // Why the viewer cannot write, as the server last said; a timeout that ran out no longer counts.
  const blockedUntil = viewer?.chatBlockedUntil ? toMillis(viewer.chatBlockedUntil) : undefined;
  const timeoutOver = viewer?.chatBlockReason === "CHAT_TIMED_OUT" && (blockedUntil ?? 0) <= now;
  const blocked = viewer && !viewer.canChat && !timeoutOver ? viewer.chatBlockReason : "";
  useEffect(() => {
    if (blocked) field.put("");
  }, [blocked]);

  if (blocked) {
    return (
      <p
        className="mx-3 mb-3 rounded-2xl bg-surface-2 px-4 py-3 text-center text-sm font-bold text-ink-soft"
        data-testid="chat-blocked"
      >
        {blocked === "CHAT_TIMED_OUT" && blockedUntil
          ? t("chat.blocked.CHAT_TIMED_OUT", {
              time: formatDate(i18n.language, blockedUntil, "time"),
            })
          : t(`chat.blocked.${blocked}`, { defaultValue: t("chat.blocked.other") })}
      </p>
    );
  }

  const askGuest = (event: SyntheticEvent, ask = true) => {
    if (!guest) return;
    event.preventDefault();
    event.stopPropagation();
    if (ask) askToSignUp();
  };

  const trimmed = field.text.trim();
  const canSend = trimmed.length > 0 && wait === 0;
  const submit = () => {
    // A second submit in the same frame (before `isPending` shows) sends nothing.
    if (!canSend || inFlight.current) return;
    inFlight.current = true;
    send.mutate(
      { text: trimmed },
      {
        onSettled: () => {
          inFlight.current = false;
        },
      },
    );
  };

  return (
    <div
      // A press opens nothing for a guest (a stamp picker opens on the press itself).
      onPointerDownCapture={(event) => askGuest(event, false)}
      onClickCapture={askGuest}
      onKeyDownCapture={(event) => {
        if (event.key.length === 1 || event.key === "Enter") askGuest(event);
      }}
    >
      <MessageComposer
        field={field}
        label={t("chat.inputLabel")}
        placeholder={
          stream.chat?.slowModeSeconds && !exempt
            ? t("chat.placeholderSlow", { count: stream.chat.slowModeSeconds })
            : t("chat.placeholder")
        }
        sendLabel={t("chat.send")}
        max={CHAT_MAX_LENGTH}
        inputMax={CHAT_MAX_LENGTH}
        singleLine
        readOnly={guest}
        stamp={
          stream.chat?.stampsEnabled
            ? { onPick: (stamp) => send.mutate({ stampId: stamp.id }), disabled: wait > 0 }
            : undefined
        }
        coins={onGift && { label: t("gift.open"), onOpen: onGift }}
        above={
          wait > 0 && (
            <p
              className="flex items-center gap-1.5 px-4 pt-2 text-xs font-bold text-ink-soft"
              role="timer"
              data-testid="slow-mode-wait"
            >
              <Hourglass className="size-3.5" />
              {t("chat.slowWait", { count: wait })}
            </p>
          )
        }
        canSend={canSend}
        sending={send.isPending}
        onSend={submit}
      />
    </div>
  );
}
