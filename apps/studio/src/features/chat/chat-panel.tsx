import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, live } from "@tokuly/api";
import { authorName, CHAT_MAX_LENGTH, CHAT_ROLE_KEYS, chatLineRights } from "@tokuly/core/live";
import { formatCount } from "@tokuly/core/video";
import {
  PictureInPicture,
  PictureInPicture2,
  Pin,
  PinOff,
  Send,
  Settings2,
  Timer,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { IconButton } from "#/components/button";
import { LoadFailed } from "#/components/load-failed";
import { api, chatClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useChatWindow } from "./chat-window";
import { RestrictDialog } from "./restrict-dialog";
import { addOwnMessage, useChat } from "./room";
import { ChatSettingsDialog, useSaveChatSettings, useSlowModes } from "./settings-dialog";
import { StampPicker } from "./stamp-picker";

const { ChatMessageKind } = live;

/** The stream's chat with the streamer's tools: pin, delete, time out or ban, the chat's rules. */
export function ChatPanel({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const streamId = stream.summary?.id ?? "";
  const channelId = stream.summary?.channel?.id ?? "";
  const [restricting, setRestricting] = useState<common.UserSummary | null>(null);
  return (
    <section className="flex h-full min-h-0 flex-col" aria-label={t("chat.title")}>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b-2 border-line px-3">
        {/* The tab above names the chat; the heading stays for screen readers. */}
        <h2 className="sr-only">{t("chat.title")}</h2>
        <span className="flex-1" />
        {stream.viewer?.isOwner && stream.chat && <Rules stream={stream} chat={stream.chat} />}
        <WindowButton streamId={streamId} />
      </header>
      {stream.pinnedMessage && <PinnedLine stream={stream} message={stream.pinnedMessage} />}
      <ChatLines stream={stream} onRestrict={setRestricting} />
      {stream.summary?.status !== live.StreamStatus.ENDED && (
        <Composer streamId={streamId} stamps={Boolean(stream.chat?.stampsEnabled)} />
      )}
      <RestrictDialog
        channelId={channelId}
        user={restricting}
        onClose={() => setRestricting(null)}
      />
    </section>
  );
}

/** Gives the chat a window of its own; pressed while it has one, and then closes it. */
function WindowButton({ streamId }: { streamId: string }) {
  const { t } = useTranslation("studio");
  const chatWindow = useChatWindow();
  const open = chatWindow.streamId === streamId;
  return (
    <IconButton
      label={t(open ? "chat.closeWindow" : "chat.openWindow")}
      aria-pressed={open}
      onClick={() => chatWindow.toggle(streamId)}
    >
      {open ? <PictureInPicture /> : <PictureInPicture2 />}
    </IconButton>
  );
}

/**
 * The rules of the chat: slow mode at hand, for when it flies by, and the rest in a dialog. Once
 * the stream is over there is nobody left to hold to them.
 */
function Rules({ stream, chat }: { stream: live.Stream; chat: live.ChatSettings }) {
  const { t } = useTranslation("studio");
  const streamId = stream.summary?.id ?? "";
  const [open, setOpen] = useState(false);
  const update = useSaveChatSettings(streamId);
  const slowModes = useSlowModes(chat.slowModeSeconds);
  if (stream.summary?.status === live.StreamStatus.ENDED) return null;
  return (
    <>
      <label className="flex items-center gap-2 text-xs font-black text-ink-soft">
        <Timer className="size-4" />
        {t("live:chatSettings.slowMode")}
        <select
          className="h-8 rounded-full border-2 border-line bg-surface px-2 text-xs font-black text-ink"
          value={String(chat.slowModeSeconds)}
          disabled={update.isPending}
          onChange={(event) =>
            update.mutate({ ...chat, slowModeSeconds: Number(event.target.value) })
          }
          data-testid="slow-mode"
        >
          {slowModes.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {mode.label}
            </option>
          ))}
        </select>
      </label>
      <IconButton label={t("live:chatSettings.open")} onClick={() => setOpen(true)}>
        <Settings2 />
      </IconButton>
      <ChatSettingsDialog
        streamId={streamId}
        chat={chat}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

function PinnedLine({ stream, message }: { stream: live.Stream; message: live.ChatMessage }) {
  const { t } = useTranslation("studio");
  const streamId = stream.summary?.id ?? "";
  const unpin = useMutation({
    mutationFn: () => chatClient().unpinChatMessage({ streamId }),
    onSuccess: () => toast.success(t("chat.unpinned")),
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <div
      className="mx-3 mt-3 flex items-start gap-2 rounded-2xl bg-brand-soft px-3 py-2"
      data-testid="pinned-line"
    >
      <Pin className="mt-0.5 size-4 shrink-0 text-brand-strong" />
      <p className="selectable min-w-0 flex-1 text-sm">
        <span className="font-black">{authorName(message)}</span> {message.text}
      </p>
      {stream.viewer?.isModerator && (
        <IconButton label={t("chat.unpin")} onClick={() => unpin.mutate()}>
          <PinOff />
        </IconButton>
      )}
    </div>
  );
}

function ChatLines({
  stream,
  onRestrict,
}: {
  stream: live.Stream;
  onRestrict(user: common.UserSummary): void;
}) {
  const { t } = useTranslation("live");
  const streamId = stream.summary?.id ?? "";
  const query = useChat(streamId);
  const messages = query.data ?? [];
  const list = useRef<HTMLOListElement>(null);
  const atEnd = useRef(true);
  // New lines scroll into view while the streamer is reading the newest ones.
  useEffect(() => {
    const element = list.current;
    if (element && atEnd.current && messages.length > 0) element.scrollTop = element.scrollHeight;
  }, [messages]);
  if (query.isLoadingError)
    return (
      <div className="min-h-0 flex-1 p-4">
        <LoadFailed query={query} />
      </div>
    );
  if (!query.isPending && messages.length === 0)
    return (
      <div className="grid min-h-0 flex-1 place-items-center p-6 text-center">
        <p className="text-sm font-bold text-ink-soft">{t("chat.emptyTitle")}</p>
      </div>
    );
  return (
    <ol
      ref={list}
      onScroll={(event) => {
        const element = event.currentTarget;
        atEnd.current = element.scrollHeight - element.scrollTop - element.clientHeight < 40;
      }}
      className="min-h-0 flex-1 overflow-y-auto py-2"
      data-testid="chat-list"
    >
      {messages.map((message) => (
        <ChatLine key={message.id} stream={stream} message={message} onRestrict={onRestrict} />
      ))}
    </ol>
  );
}

function ChatLine({
  stream,
  message,
  onRestrict,
}: {
  stream: live.Stream;
  message: live.ChatMessage;
  onRestrict(user: common.UserSummary): void;
}) {
  const { t, i18n } = useTranslation("live");
  const selfId = api.session.state.status === "signedIn" ? api.session.state.me.user?.id : "";
  const rights = chatLineRights(message, stream.viewer, selfId);
  const remove = useMutation({
    mutationFn: () => chatClient().deleteChatMessage({ messageId: message.id }),
    onSuccess: () => toast.success(t("chat.deleted")),
    onError: (error) => toast.error(errorMessage(error)),
  });
  const pin = useMutation({
    mutationFn: () => chatClient().pinChatMessage({ messageId: message.id }),
    onSuccess: () => toast.success(t("chat.pinned")),
    onError: (error) => toast.error(errorMessage(error)),
  });

  if (message.kind === ChatMessageKind.NOTICE) {
    const notice = message.notice;
    if (notice?.kind !== live.ChatNoticeKind.RAID) return null;
    return (
      <li className="px-3 py-1.5 text-sm font-bold text-brand-strong" data-testid="chat-notice">
        {t("chat.raidNotice", {
          count: Number(notice.viewerCount),
          name: notice.channel?.name ?? "",
          formatted: formatCount(i18n.language, notice.viewerCount),
        })}
      </li>
    );
  }
  const author = message.author?.user;
  const gift = message.kind === ChatMessageKind.GIFT ? message.gift : undefined;
  const role = CHAT_ROLE_KEYS[message.role];
  return (
    <li
      className={cn(
        "group relative flex items-start gap-2 px-3 py-1.5 hover:bg-surface-2",
        gift && "mx-2 my-1 rounded-2xl bg-sun/40",
      )}
      data-testid="chat-line"
    >
      <p className="selectable min-w-0 flex-1 text-sm leading-relaxed break-words">
        <span className="mr-1.5 font-black text-ink-soft">{authorName(message)}</span>
        {role && (
          <span className="mr-1.5 rounded-full bg-surface-3 px-1.5 py-0.5 text-[10px] font-black">
            {t(`chatRole.${role}`)}
          </span>
        )}
        {gift && (
          <span className="mr-1.5 rounded-full bg-sun px-2 py-0.5 text-xs font-black text-[#17122b]">
            🎁 {formatCount(i18n.language, gift.coins)}
          </span>
        )}
        {message.kind === ChatMessageKind.STAMP ? (
          message.stamp?.imageUrl ? (
            <img src={message.stamp.imageUrl} alt={message.stamp.name} className="inline size-10" />
          ) : (
            <span className="text-ink-faint">{t("chat.stampGone")}</span>
          )
        ) : (
          message.text
        )}
      </p>
      {(rights.pin || rights.delete || rights.restrict) && (
        // Shown on hover; always in the tab order, and shown while one of them has the focus.
        <span className="absolute top-0.5 right-2 flex items-center gap-0.5 rounded-full bg-surface px-1 opacity-0 shadow-pop-sm group-hover:opacity-100 focus-within:opacity-100">
          {rights.pin && (
            <IconButton label={t("chat.pin")} disabled={pin.isPending} onClick={() => pin.mutate()}>
              <Pin />
            </IconButton>
          )}
          {rights.delete && (
            <IconButton
              label={t("chat.delete")}
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
              className="hover:text-danger"
            >
              <Trash2 />
            </IconButton>
          )}
          {rights.restrict && author && (
            <IconButton
              label={t("moderation.restrictUser", { name: author.displayName })}
              onClick={() => onRestrict(author)}
              className="hover:text-danger"
            >
              <Timer />
            </IconButton>
          )}
        </span>
      )}
    </li>
  );
}

/** The streamer writes, or sends a stamp while the chat takes them. */
function Composer({ streamId, stamps }: { streamId: string; stamps: boolean }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const send = useMutation({
    mutationFn: (line: { text: string } | { stampId: string }) =>
      chatClient().sendChatMessage({ streamId, ...line }),
    onSuccess: ({ message }, line) => {
      if (message) addOwnMessage(queryClient, message);
      if ("text" in line) setText("");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const body = text.trim();
  return (
    <form
      className="flex shrink-0 items-center gap-2 border-t-2 border-line p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (body && !send.isPending) send.mutate({ text: body });
      }}
    >
      <StampPicker
        disabled={!stamps || send.isPending}
        onPick={(stamp) => send.mutate({ stampId: stamp.id })}
      />
      <input
        className="h-10 min-w-0 flex-1 rounded-full border-2 border-line bg-surface px-4 text-sm font-medium focus:border-brand"
        aria-label={t("chat.inputLabel")}
        placeholder={t("chat.placeholder")}
        value={text}
        maxLength={CHAT_MAX_LENGTH}
        onChange={(event) => setText(event.target.value)}
      />
      <button
        type="submit"
        aria-label={t("chat.send")}
        disabled={!body || send.isPending}
        className="pressable sticker grid size-10 shrink-0 place-items-center rounded-full bg-brand text-on-brand disabled:opacity-50"
      >
        <Send className="size-4" />
      </button>
    </form>
  );
}
