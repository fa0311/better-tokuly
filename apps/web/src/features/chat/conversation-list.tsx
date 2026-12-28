import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type chat, toMillis } from "@tokuly/api";
import {
  isGroup,
  isMuted,
  isSecret,
  isUnread,
  peerOf,
  personId,
  viewerIdIn,
  whoIn,
} from "@tokuly/core/chat";
import { HEADER_MENUS } from "@tokuly/core/navigation";
import {
  ArrowUpToLine,
  AtSign,
  BellOff,
  Check,
  Lock,
  MoreHorizontal,
  PhoneCall,
  SquarePen,
} from "lucide-react";
import { useState } from "react";
import { UserName } from "#/components/identity";
import { NavIcon } from "#/components/nav-icon";
import { CountBadge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { ContextActions, Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, FillPage, HeaderButton, Skeleton } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { SearchField } from "#/components/ui/search-field";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { FreeRow } from "#/features/plans";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useConversationActions } from "./actions";
import { AnonymousMark } from "./anonymous";
import type { ListFilter } from "./api";
import { ConversationAvatar } from "./conversation-avatar";
import { type ConversationDialog, ConversationDialogs } from "./conversation-dialogs";
import { useConversationMenu } from "./conversation-menu";
import { useConversationList, useUnread, useUnreadOf } from "./conversations";
import { ListSearch } from "./list-search";
import { useTyping } from "./live";
import { useNamedLink } from "./named-link";
import { NewChatDialog } from "./new-chat-dialog";
import { matchesQuery, useTitleOf, useWho } from "./people";
import { previewText } from "./preview";
import { useCalled } from "./secret/held";
import { listTime } from "./text";

/** Those of the lists nothing is missing from. */
const EMPTY_EMOJI = { requests: "📮", archived: "🗄️" } as const;

/**
 * The list pane: the viewer's conversations (inbox, message requests,
 * archive), a search over them, their friends and all their messages, and the
 * way to start a new chat or group.
 */
export function ConversationList({
  activeId,
  onOpen,
}: {
  activeId?: string;
  onOpen(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const me = useMe();
  const myId = me?.user?.id ?? "";
  const called = useCalled();
  const [filter, setFilter] = useState<ListFilter>("inbox");
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [dialog, setDialog] = useState<ConversationDialog>(null);
  const unread = useUnread();
  const list = useConversationList(filter);
  const conversations = list.data?.pages.flatMap((page) => page.conversations) ?? [];
  const searching = query.trim().length > 0;
  const shown = searching
    ? conversations.filter((conversation) =>
        matchesQuery(called(conversation, myId), myId, query, whoIn(queryClient, conversation.id)),
      )
    : conversations;

  return (
    <FillPage
      title={t("list.title")}
      width="full"
      actions={
        <>
          {(HEADER_MENUS.chat ?? []).map((page) => (
            <HeaderButton key={page.id} label={t(page.label)} to={page.path} tone="soft">
              <NavIcon name={page.icon} className="size-5" />
            </HeaderButton>
          ))}
          <HeaderButton label={t("calls.history")} to="/chat/calls" tone="soft">
            <PhoneCall className="size-5" />
          </HeaderButton>
          <Button
            size="icon-sm"
            aria-label={t("new.title")}
            title={t("new.title")}
            onClick={() => setCreating(true)}
          >
            <SquarePen className="size-[18px]" />
          </Button>
        </>
      }
    >
      <div className="flex shrink-0 flex-col gap-3 px-4 pt-3 pb-3">
        <SearchField value={query} onChange={setQuery} placeholder={t("list.search")} />
        <Tabs<ListFilter>
          value={filter}
          onChange={setFilter}
          items={[
            { value: "inbox", label: t("list.tabs.inbox") },
            { value: "requests", label: t("list.tabs.requests"), badge: unread.pendingRequests },
            { value: "archived", label: t("list.tabs.archived"), badge: unread.archivedUnread },
          ]}
        />
      </div>

      <Scroller
        name="conversations"
        view={filter}
        className="min-h-0 flex-1 px-2 pb-32 md:pb-4"
        data-testid="conversation-list"
      >
        {/* Who is free right now: "あそぼ！" starts right where the conversations are. */}
        {filter === "inbox" && !searching && <FreeRow className="px-2 pb-3" />}
        {notRead(list) ? (
          <NotRead query={list} loading={<ConversationsSkeleton />} />
        ) : shown.length > 0 ? (
          <ul className="flex flex-col gap-0.5">
            {shown.map((conversation) => (
              <li key={conversation.id}>
                <ConversationRow
                  conversation={conversation}
                  accountId={myId}
                  active={conversation.id === activeId}
                  request={filter === "requests"}
                  onDialog={setDialog}
                />
              </li>
            ))}
          </ul>
        ) : searching ? null : filter === "inbox" ? (
          <Nothing of="chats" runs={{ newChat: () => setCreating(true) }} />
        ) : (
          <EmptyState
            emoji={EMPTY_EMOJI[filter]}
            title={t(`list.empty.${filter}.title`)}
            body={t(`list.empty.${filter}.body`)}
          />
        )}
        {searching ? (
          <ListSearch
            query={query}
            myId={myId}
            shownIds={shown.flatMap((conversation) =>
              isGroup(conversation)
                ? []
                : conversation.members.flatMap((member) => personId(member) ?? []),
            )}
            empty={shown.length === 0}
            onOpen={onOpen}
          />
        ) : (
          <LoadMore query={list} />
        )}
      </Scroller>

      <NewChatDialog open={creating} onOpenChange={setCreating} onOpen={onOpen} />
      <ConversationDialogs dialog={dialog} myId={myId} onClose={() => setDialog(null)} />
    </FillPage>
  );
}

function ConversationsSkeleton() {
  return (
    <div className="flex flex-col gap-2 px-2">
      {[0, 1, 2, 3, 4].map((index) => (
        <Skeleton key={index} className="h-[4.25rem]" />
      ))}
    </div>
  );
}

function ConversationRow({
  conversation,
  accountId,
  active,
  request,
  onDialog,
}: {
  conversation: chat.Conversation;
  accountId: string;
  active: boolean;
  request: boolean;
  onDialog(dialog: ConversationDialog): void;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  const menu = useConversationMenu(conversation, onDialog, { inList: true });
  const myId = viewerIdIn(conversation, accountId);
  const who = useWho(conversation.id);
  const typing = useTyping(conversation.id, myId);
  const link = useNamedLink(conversation.lastMessage?.text, conversation);
  const viewer = conversation.viewer;
  const group = isGroup(conversation);
  const unread = useUnreadOf(conversation);
  const muted = isMuted(viewer);
  const title = titleOf(conversation, myId);
  const preview = conversation.activeCallId
    ? t("list.inCall")
    : typing.length > 0
      ? t("typing.short")
      : isSecret(conversation)
        ? t("secret.preview")
        : previewText(conversation.lastMessage, { myId, who }, group, link);

  return (
    <div className="group relative">
      <ContextActions title={title} actions={menu}>
        <Link
          to="/chat/$conversationId"
          params={{ conversationId: conversation.id }}
          aria-current={active ? "page" : undefined}
          data-testid="conversation-row"
          className={cn(
            "flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-surface-2",
            active && "bg-brand-soft hover:bg-brand-soft",
          )}
        >
          <ConversationAvatar conversation={conversation} myId={myId} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              {group ? (
                <span className="truncate font-black">{title}</span>
              ) : (
                <UserName user={peerOf(conversation, myId)} link={false} className="font-black" />
              )}
              {group && (
                <span className="shrink-0 text-xs font-bold text-ink-faint">
                  {conversation.memberCount}
                </span>
              )}
              <AnonymousMark conversation={conversation} />
              {isSecret(conversation) && (
                <Lock className="size-3.5 shrink-0 text-ink-faint" aria-label={t("secret.badge")} />
              )}
              {muted && (
                <BellOff
                  className="size-3.5 shrink-0 text-ink-faint"
                  aria-label={t("list.muted")}
                />
              )}
              {viewer?.pinned && (
                <ArrowUpToLine
                  className="size-3.5 shrink-0 text-ink-faint"
                  aria-label={t("list.pinned")}
                />
              )}
              <span className="ml-auto shrink-0 pl-2 text-xs font-bold text-ink-faint md:group-hover:invisible">
                {listTime(toMillis(conversation.lastActivityAt))}
              </span>
            </span>
            <span className="mt-0.5 flex items-center gap-1.5">
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-sm",
                  conversation.activeCallId
                    ? "font-bold text-success"
                    : typing.length > 0
                      ? "font-bold text-brand"
                      : isUnread(unread)
                        ? "font-bold text-ink"
                        : "text-ink-soft",
                )}
              >
                {preview || " "}
              </span>
              {unread.mentions > 0 && (
                <span
                  className="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-on-brand"
                  role="img"
                  aria-label={t("list.mentioned")}
                >
                  <AtSign className="size-3" />
                </span>
              )}
              <CountBadge
                count={unread.count}
                className={cn("shrink-0 border-0", muted && "bg-ink-faint")}
              />
              {/* Marked by the viewer with nothing new in it: a dot, in the place of the count. */}
              {unread.marked && unread.count === 0 && (
                <span
                  className="grid size-5 shrink-0 place-items-center"
                  role="img"
                  aria-label={t("list.markedUnread")}
                >
                  <span className={cn("size-2.5 rounded-full bg-pink", muted && "bg-ink-faint")} />
                </span>
              )}
            </span>
          </span>
        </Link>
      </ContextActions>
      {menu.length > 0 && (
        // Hidden but laid out, and kept while its menu is open: the menu is placed at its button.
        <div className="absolute top-1.5 right-2 hidden md:invisible md:block md:group-focus-within:visible md:group-hover:visible md:has-[[data-popup-open]]:visible">
          <Menu
            title={title}
            actions={menu}
            trigger={
              <button
                type="button"
                aria-label={t("menu.more", { name: title })}
                className="grid size-7 place-items-center rounded-full bg-surface text-ink-soft shadow-pop-sm hover:text-ink"
              >
                <MoreHorizontal className="size-4" />
              </button>
            }
          />
        </div>
      )}
      {request && (
        <div className="flex gap-2 px-3 pb-2 pl-[4.25rem]">
          <Button
            size="sm"
            variant="lime"
            icon={<Check className="size-4" />}
            onClick={() => void actions.respond(conversation, true)}
          >
            {t("request.accept")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => void actions.respond(conversation, false)}
          >
            {t("request.decline")}
          </Button>
        </div>
      )}
    </div>
  );
}
