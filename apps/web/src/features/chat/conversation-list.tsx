import { useQueries, useQueryClient } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import {
  isGroup,
  isMuted,
  isSecret,
  isUnread,
  listRowsQueries,
  peerOf,
  personId,
  type RequestStep,
  requestOf,
  unsentIn,
  viewerIdIn,
  whoIn,
} from "@tokuly/core/chat";
import { HEADER_MENUS } from "@tokuly/core/navigation";
import { ArrowUpToLine, AtSign, BellOff, Lock, PhoneCall, SquarePen } from "lucide-react";
import { useState } from "react";
import { DecisionPlace, useDecided } from "#/components/decided";
import { UserName } from "#/components/identity";
import { NavIcon } from "#/components/nav-icon";
import { CountBadge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { LoadMore } from "#/components/ui/load-more";
import { ContextActions } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, FillPage, HeaderButton, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Scroller } from "#/components/ui/scroller";
import { SearchField } from "#/components/ui/search-field";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { useMe } from "#/stores/session";
import { useConversationActions } from "./actions";
import { AnonymousMark } from "./anonymous";
import { conversationClient, type ListFilter } from "./api";
import { ConversationAvatar } from "./conversation-avatar";
import { type ConversationDialog, ConversationDialogs } from "./conversation-dialogs";
import { useConversationMenu } from "./conversation-menu";
import { useConversationList, useUnread, useUnreadOf } from "./conversations";
import { ListSearch } from "./list-search";
import { useLive, useTyping } from "./live";
import { useNamedLink } from "./named-link";
import { NewChatDialog } from "./new-chat-dialog";
import { NowRow } from "./now-row";
import { useOutbox, useOutgoing } from "./outbox";
import { matchesQuery, useTitleOf, useWho } from "./people";
import { useChatSentences } from "./preview";
import { RequestSteps } from "./request-steps";
import { useCalled } from "./secret/held";
import { useChatTimes } from "./text";

/** One that is taken back and written again is another. */
const requestAsItIs = ({ id, lastSeq }: chat.Conversation) => `${id}:${lastSeq}`;

/** What was done with a request, where its buttons were. */
const STEP_SAID = {
  accept: "toast.requestAccepted",
  decline: "toast.requestDeclined",
  withdraw: "toast.requestWithdrawn",
} as const;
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
  const [filter, setFilter] = useVisitState<ListFilter>("talks", "inbox");
  const queryClient = useQueryClient();
  const [query, setQuery] = useVisitState("talks words", "");
  const [creating, setCreating] = useState(false);
  const [dialog, setDialog] = useState<ConversationDialog>(null);
  const unread = useUnread();
  const list = useConversationList(filter);
  const outgoing = useOutbox((state) => state.items);
  const conversations = useQueries(
    listRowsQueries(
      queryClient,
      conversationClient,
      useLive.getState(),
      filter,
      list.data?.pages.flatMap((page) => page.conversations) ?? [],
      outgoing,
    ),
  );
  const searching = query.trim().length > 0;
  const shown = searching
    ? conversations.filter((conversation) =>
        matchesQuery(called(conversation, myId), myId, query, whoIn(queryClient, conversation.id)),
      )
    : conversations;
  const actions = useConversationActions();
  // A request that was answered or taken back stays where it was, until another list or search is looked at.
  const asked = useDecided(shown, requestAsItIs, `${filter}:${query.trim()}`);
  // One that is written to again stands where its news has it.
  const rows = asked.rows.filter(
    ({ id, lastSeq }) => !asked.rows.some((other) => other.id === id && other.lastSeq > lastSeq),
  );
  const answer = (conversation: chat.Conversation, step: RequestStep) =>
    asked.hold(
      actions.respond(conversation, step).then((done) => {
        if (done) asked.decide(conversation, t(STEP_SAID[step]));
        return done;
      }),
      conversation,
    );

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
            { value: "inbox", label: t("list.tabs.inbox"), badge: unread.unreadConversations },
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
        {/* Who is together or free right now, right where the conversations are. */}
        {filter === "inbox" && !searching && <NowRow className="px-2 pb-3" />}
        {notRead(list) ? (
          <NotRead query={list} loading={<ConversationsSkeleton />} />
        ) : rows.length > 0 ? (
          <ul className="flex flex-col gap-0.5">
            {rows.map((conversation) => (
              <li key={conversation.id}>
                <ConversationRow
                  conversation={conversation}
                  accountId={myId}
                  active={conversation.id === activeId}
                  onDialog={setDialog}
                  said={asked.saidOf(conversation)}
                  onStep={(step) => void answer(conversation, step)}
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
  onDialog,
  said,
  onStep,
}: {
  conversation: chat.Conversation;
  accountId: string;
  active: boolean;
  onDialog(dialog: ConversationDialog): void;
  /** What was done with its request here. */
  said: string | undefined;
  onStep(step: RequestStep): void;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  // Declined or taken back, it is no talk of the viewer's any more.
  const left = said !== undefined && said !== t(STEP_SAID.accept);
  const { listTime } = useChatTimes();
  const { previewText } = useChatSentences();
  const menu = useConversationMenu(conversation, onDialog, { inList: true, onStep });
  const myId = viewerIdIn(conversation, accountId);
  const who = useWho(conversation.id);
  const typing = useTyping(conversation.id, myId);
  const link = useNamedLink(conversation.lastMessage?.text, conversation);
  const viewer = conversation.viewer;
  const request = requestOf(conversation);
  const group = isGroup(conversation);
  const unread = useUnreadOf(conversation);
  const muted = isMuted(viewer);
  const title = titleOf(conversation, myId);
  const unsent = unsentIn(useOutgoing(conversation.id));
  const preview = conversation.activeCallId
    ? t("list.inCall")
    : unsent
      ? t(unsent === "failed" ? "message.failed" : "list.unsentWaits")
      : typing.length > 0
        ? t("typing.short")
        : isSecret(conversation)
          ? t("secret.preview")
          : previewText(conversation.lastMessage, { myId, who }, group, link);

  return (
    <div>
      <ContextActions title={title} actions={said === undefined ? menu : []}>
        <div>
          <Row
            link={
              left
                ? undefined
                : { to: "/chat/$conversationId", params: { conversationId: conversation.id } }
            }
            selected={active}
            leads={false}
            data-testid="conversation-row"
            leading={<ConversationAvatar conversation={conversation} myId={myId} />}
            name={title}
            menu={said === undefined ? menu : undefined}
            title={group ? title : <UserName user={peerOf(conversation, myId)} link={false} />}
            badges={
              <>
                {group && (
                  <span className="shrink-0 text-xs font-bold text-ink-faint">
                    {conversation.memberCount}
                  </span>
                )}
                <AnonymousMark conversation={conversation} />
                {isSecret(conversation) && (
                  <Lock
                    className="size-3.5 shrink-0 text-ink-faint"
                    aria-label={t("secret.badge")}
                  />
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
                <span className="ml-auto shrink-0 pl-2 text-xs font-bold text-ink-faint">
                  {listTime(toMillis(conversation.lastActivityAt))}
                </span>
              </>
            }
            below={
              <span className="mt-0.5 flex items-center gap-1.5">
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-sm",
                    conversation.activeCallId
                      ? "font-bold text-success"
                      : unsent
                        ? cn("font-bold", unsent === "failed" ? "text-danger" : "text-ink-soft")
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
                    <span
                      className={cn("size-2.5 rounded-full bg-pink", muted && "bg-ink-faint")}
                    />
                  </span>
                )}
              </span>
            }
          >
            {/* The room of the ⋯, which has nothing more to offer here. */}
            {said !== undefined && <span className="size-11 shrink-0" />}
          </Row>
        </div>
      </ContextActions>
      {(request || said !== undefined) && (
        // Drawn by hand: the answers to a request, under the words of its row, which a phone has no room beside.
        <div className="flex items-center gap-2 px-3 pb-2 pl-[4.25rem]">
          {request === "waits" && said === undefined && (
            <Chip className="shrink-0" data-testid="request-waiting">
              {t("request.waiting")}
            </Chip>
          )}
          {/* As tall as the buttons, which an accepted request has no more. */}
          <DecisionPlace said={said} className="min-h-9 min-w-0 flex-1 text-sm">
            <span className="flex gap-2">
              <RequestSteps conversation={conversation} size="sm" onStep={onStep} />
            </span>
          </DecisionPlace>
        </div>
      )}
    </div>
  );
}
