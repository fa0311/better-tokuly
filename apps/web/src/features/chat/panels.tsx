import { useInfiniteQuery } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import { groupAsSender, pinnedQuery, whoById } from "@tokuly/core/chat";
import { type MediaTab, sharedMediaQuery } from "@tokuly/core/chat/contents";
import { MessageSquareShare, PinOff, X } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SearchField } from "#/components/ui/search-field";
import { Tabs } from "#/components/ui/tabs";
import { MediaViewer, type ViewerItem } from "#/features/media";
import { useMediaQuery } from "#/lib/media-query";
import { closeOver } from "#/lib/unsent";
import { useTranslation } from "#/lib/use-translation";
import { chatKeys, messageClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { errorMessage } from "./errors";
import { FileRow, VisualTile, VoicePlayer } from "./media-parts";
import { MessageSummary } from "./message-result";
import { useMessageActions } from "./messages";
import { useChatTimes } from "./text";

/**
 * A panel that goes with the open conversation (details, search, pins,
 * media): a column beside it where the screen is wide enough for three, a
 * dialog (a sheet on phones) everywhere else.
 */
export function SidePanel({
  title,
  onClose,
  named,
  foot,
  body,
  children,
}: {
  title: ReactNode;
  onClose(): void;
  /** The address asks for it (`Dialog`). */
  named: boolean;
  /** Below what scrolls, from edge to edge. */
  foot?: ReactNode;
  /** What is in it: where words of the person may be (`lib/unsent.ts`). */
  body: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const { t } = useTranslation("chat");
  const docked = useMediaQuery("(min-width: 1180px)");
  if (!docked) {
    return (
      <Dialog
        open
        onOpenChange={(open) => !open && onClose()}
        named={named}
        title={title}
        foot={foot}
        className="h-[85dvh] sm:h-[min(44rem,calc(100dvh-4rem))]"
      >
        <div ref={body} className="contents">
          {children}
        </div>
      </Dialog>
    );
  }
  return (
    <aside
      className="flex h-full w-[22rem] shrink-0 flex-col border-l-2 border-line bg-surface"
      data-testid="side-panel"
    >
      <header className="flex h-16 shrink-0 items-center gap-2 border-b-2 border-line px-4">
        <Heading oneLine className="flex-1">
          {title}
        </Heading>
        <button
          type="button"
          aria-label={t("actions.close")}
          onClick={() => closeOver(body.current, onClose)}
          className="grid size-9 place-items-center rounded-full hover:bg-surface-2"
        >
          <X className="size-5" />
        </button>
      </header>
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {children}
      </div>
      {foot}
    </aside>
  );
}

function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-14" />
      ))}
    </div>
  );
}

/** One message as a row of a result list; a press brings it on screen in the conversation. */
function MessageResult({
  message,
  onOpen,
  trailing,
}: {
  message: chat.Message;
  onOpen(): void;
  trailing?: ReactNode;
}) {
  const { me, conversation } = useConversationContext();
  return (
    <div
      className="flex items-center gap-1 rounded-2xl hover:bg-surface-2"
      data-testid="message-result"
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-start gap-3 px-2 py-2 text-left"
      >
        <MessageSummary message={message} conversation={conversation} myId={me.id} />
      </button>
      {trailing}
    </div>
  );
}

/** Search in this conversation: messages whose text contains what was typed, newest first. */
export function SearchPanel({
  find = "",
  onOpen,
}: {
  /** Words it opens with. */
  find?: string;
  onOpen(messageId: string): void;
}) {
  const { t } = useTranslation("chat");
  const { conversation } = useConversationContext();
  const [query, setQuery] = useState(find);
  const [debounced, setDebounced] = useState(find.trim());
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  const results = useInfiniteQuery({
    queryKey: chatKeys.search(conversation.id, debounced),
    queryFn: ({ pageParam }) =>
      messageClient().searchMessages({
        conversationId: conversation.id,
        query: debounced,
        page: { cursor: pageParam, limit: 30 },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled: debounced.length > 0,
  });
  const messages = results.data?.pages.flatMap((page) => page.messages) ?? [];

  return (
    <div className="flex flex-col gap-3">
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={t("search.placeholder")}
        autoFocus
      />
      {!debounced ? (
        <EmptyState emoji="🔎" title={t("search.start")} />
      ) : notRead(results) ? (
        <NotRead query={results} namespace="chat" loading={<RowsSkeleton />} compact />
      ) : messages.length === 0 ? (
        <EmptyState emoji="🫥" title={t("search.empty")} />
      ) : (
        <div className="-mx-2 flex flex-col">
          {messages.map((message) => (
            <MessageResult key={message.id} message={message} onOpen={() => onOpen(message.id)} />
          ))}
          <LoadMore query={results} />
        </div>
      )}
    </div>
  );
}

/** The pinned messages of the conversation, most recently pinned first. */
export function PinnedPanel({ onOpen }: { onOpen(messageId: string): void }) {
  const { t } = useTranslation("chat");
  const { conversation, accepted } = useConversationContext();
  const actions = useMessageActions();
  const pinned = useInfiniteQuery(pinnedQuery(messageClient, conversation.id));
  const messages = pinned.data?.pages.flatMap((page) => page.messages) ?? [];

  if (notRead(pinned)) return <NotRead query={pinned} loading={<RowsSkeleton />} />;
  if (messages.length === 0)
    return <EmptyState emoji="📌" title={t("pins.empty")} body={t("pins.emptyBody")} />;
  return (
    <div className="-mx-2 flex flex-col">
      {messages.map((message) => (
        <MessageResult
          key={message.id}
          message={message}
          onOpen={() => onOpen(message.id)}
          trailing={
            accepted && (
              <button
                type="button"
                aria-label={t("message.unpin")}
                title={t("message.unpin")}
                onClick={() =>
                  actions.pin(message, false).catch((error) => toast.error(errorMessage(error)))
                }
                className="mr-1 grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3 hover:text-ink"
              >
                <PinOff className="size-4" />
              </button>
            )
          }
        />
      ))}
      <LoadMore query={pinned} />
    </div>
  );
}

/** Everything shared in the conversation: photos and videos as a grid, voice messages and files as lists. */
export function MediaPanel({ onOpen }: { onOpen(messageId: string): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { dateTime } = useChatTimes();
  const { conversation, me, who } = useConversationContext();
  const [tab, setTab] = useState<MediaTab>("visual");
  const [viewing, setViewing] = useState<number | null>(null);
  const shared = useInfiniteQuery({
    ...sharedMediaQuery(messageClient, conversation.id, tab),
  });
  const items = (shared.data?.pages.flatMap((page) => page.items) ?? []).filter(
    (item) => item.attachment,
  );
  // Nobody's is what was posted as the group.
  const nameOfSender = (senderId: string) => {
    const user = senderId ? whoById(conversation, senderId, who) : groupAsSender(conversation);
    return user && nameOf({ user });
  };
  const viewer: ViewerItem[] =
    tab === "visual"
      ? items.map((item) => ({
          key: `${item.messageId}:${item.attachment!.assetId}`,
          attachment: item.attachment!,
          mine: item.senderId === me.id,
          said: { from: "message", mine: item.senderId === me.id },
          caption: [nameOfSender(item.senderId), dateTime(toMillis(item.createdAt))]
            .filter(Boolean)
            .join(" · "),
          messageId: item.messageId,
        }))
      : [];

  return (
    <div className="flex flex-col gap-3">
      <Tabs<MediaTab>
        value={tab}
        onChange={setTab}
        items={[
          { value: "visual", label: t("media.tabs.visual") },
          { value: "audio", label: t("media.tabs.audio") },
          { value: "files", label: t("media.tabs.files") },
        ]}
      />
      {notRead(shared) ? (
        <NotRead query={shared} loading={<RowsSkeleton />} />
      ) : items.length === 0 ? (
        <EmptyState
          emoji={tab === "visual" ? "🖼️" : tab === "audio" ? "🎤" : "📁"}
          title={t(`media.empty.${tab}`)}
        />
      ) : tab === "visual" ? (
        <div className="grid grid-cols-3 gap-1">
          {items.map((item, index) => (
            <VisualTile
              key={`${item.messageId}:${item.attachment!.assetId}`}
              attachment={item.attachment!}
              pixels={130}
              label={t("media.openPhoto")}
              onOpen={() => setViewing(index)}
              mine={item.senderId === me.id}
              className="aspect-square rounded-xl"
            />
          ))}
        </div>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((item) => {
            const sender = nameOfSender(item.senderId);
            const date = dateTime(toMillis(item.createdAt));
            const show = (
              <button
                type="button"
                aria-label={t("media.showInChat")}
                title={t("media.showInChat")}
                onClick={() => onOpen(item.messageId)}
                className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-3 hover:text-ink"
              >
                <MessageSquareShare className="size-4" />
              </button>
            );
            return (
              <li key={`${item.messageId}:${item.attachment!.assetId}`} data-testid="shared-item">
                {tab === "audio" ? (
                  <Row
                    title={sender}
                    note={date}
                    below={<VoicePlayer attachment={item.attachment!} tone="other" />}
                  >
                    {show}
                  </Row>
                ) : (
                  <div className="flex items-center gap-1 pr-2">
                    <FileRow
                      attachment={item.attachment!}
                      tone="plain"
                      note={[sender, date].filter(Boolean).join(" · ")}
                    />
                    {show}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <LoadMore query={shared} />
      <MediaViewer
        items={viewer}
        index={viewing}
        onIndexChange={setViewing}
        onClose={() => setViewing(null)}
        onShowInChat={onOpen}
      />
    </div>
  );
}
