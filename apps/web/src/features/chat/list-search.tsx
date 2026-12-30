import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { chat, common } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import {
  canSearchAll,
  conversationHits,
  hasMoreHits,
  hitCount,
  isGroup,
  peerOf,
  searchAllQuery,
} from "@tokuly/core/chat";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { UserName, UserRow } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { messageClient } from "./api";
import { ConversationAvatar } from "./conversation-avatar";
import { MessageSummary } from "./message-result";
import { useOpenDirect } from "./open-direct";
import { askedNow } from "./opening";
import { useFriends, useTitleOf } from "./people";

/**
 * What the chat list's search finds beyond the conversations it holds, under
 * them: friends who are not in the results already, then the messages of
 * every conversation. The messages come last and wait for the friends: until
 * those are there one placeholder stands for both, so that no answer pushes
 * another away.
 */
export function ListSearch({
  query,
  myId,
  shownIds,
  empty,
  onOpen,
}: {
  query: string;
  myId: string;
  /** The people of the conversations found. */
  shownIds: string[];
  /** No conversation was found. */
  empty: boolean;
  onOpen(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const typed = query.trim();
  const friends = useFriends(typed.replace(/^@/, ""));
  const matches = (friends.data?.friends ?? []).flatMap(({ user, reach, online, nickname }) =>
    user && !shownIds.includes(user.id) && messageTo(user, reach, "web")
      ? [{ user, online, nickname }]
      : [],
  );
  // The request follows the typing a moment later.
  const [asked] = useDebounce(typed, 300);
  const messages = useInfiniteQuery(searchAllQuery(messageClient, asked));
  const searchable = canSearchAll(typed);
  const reading = friends.isPending || (searchable && (asked !== typed || messages.isPending));
  const found = searchable && !reading ? conversationHits(messages.data?.pages) : [];

  return (
    <>
      <FriendMatches friends={matches} onOpen={onOpen} />
      {friends.isLoadingError && <NotRead query={friends} compact />}
      {friends.isPending ? (
        <HitsSkeleton key="everything" />
      ) : reading ? (
        <>
          <Heading level={4} className="px-3 pt-3 pb-1">
            {t("list.messages")}
          </Heading>
          <HitsSkeleton />
        </>
      ) : !searchable ? (
        <p className="px-3 pt-4 text-sm text-ink-faint">{t("list.messagesTooShort")}</p>
      ) : messages.isLoadingError ? (
        <NotRead query={messages} loading={null} namespace="chat" />
      ) : found.length > 0 ? (
        <section data-testid="message-hits">
          <Heading level={4} className="px-3 pt-3 pb-1">
            {t("list.messages")}
          </Heading>
          {found.map((hits) => (
            <Hits
              key={hits.conversation.id}
              hits={hits}
              conversation={hits.conversation}
              query={asked}
              myId={myId}
            />
          ))}
          <LoadMore query={messages} />
        </section>
      ) : empty && matches.length === 0 && !friends.isLoadingError ? (
        <EmptyState
          emoji="🔍"
          title={t("list.empty.search.title")}
          body={t("list.empty.search.body")}
        />
      ) : null}
    </>
  );
}

function HitsSkeleton() {
  return (
    <div className="flex flex-col gap-2 px-3 pt-1">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-14" />
      ))}
    </div>
  );
}

/** One conversation's newest hits; each opens the conversation at its message. */
function Hits({
  hits,
  conversation,
  query,
  myId,
}: {
  hits: chat.ConversationHits;
  conversation: chat.Conversation;
  query: string;
  myId: string;
}) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  return (
    <section
      aria-label={titleOf(conversation, myId)}
      className="pb-2"
      data-testid="conversation-hits"
    >
      <Heading
        level={3}
        oneLine
        icon={<ConversationAvatar conversation={conversation} myId={myId} size="sm" />}
        action={t("list.hits", { shown: hitCount(hits) })}
        className="items-center px-3 py-1.5"
      >
        {isGroup(conversation) ? (
          titleOf(conversation, myId)
        ) : (
          <UserName user={peerOf(conversation, myId)} link={false} />
        )}
      </Heading>
      {hits.messages.map((message) => (
        <Link
          key={message.id}
          to="/chat/$conversationId"
          params={{ conversationId: conversation.id }}
          search={{ message: message.id }}
          state={askedNow}
          data-testid="message-result"
          className="flex items-start gap-3 rounded-2xl px-3 py-2 hover:bg-surface-2"
        >
          <MessageSummary message={message} conversation={conversation} myId={myId} />
        </Link>
      ))}
      {hasMoreHits(hits) && (
        <Link
          to="/chat/$conversationId"
          params={{ conversationId: conversation.id }}
          search={{ find: query }}
          state={askedNow}
          className="flex min-h-11 items-center gap-1 rounded-2xl px-3 text-sm font-bold text-brand hover:bg-surface-2"
        >
          {t("list.allHits")}
          <ChevronRight className="size-4" />
        </Link>
      )}
    </section>
  );
}

/** Friends who match, one tap from a chat. */
function FriendMatches({
  friends,
  onOpen,
}: {
  friends: { user: common.UserSummary; online: boolean; nickname: string }[];
  onOpen(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const openDirect = useOpenDirect();
  const [starting, setStarting] = useState<string | null>(null);

  const start = async (userId: string) => {
    setStarting(userId);
    const conversation = await openDirect(userId);
    setStarting(null);
    if (conversation) onOpen(conversation.id);
  };

  if (friends.length === 0) return null;
  return (
    <>
      <Heading level={4} className="px-3 pt-3 pb-1">
        {t("list.friends")}
      </Heading>
      <ul>
        {friends.map(({ user, online, nickname }) => (
          <li key={user.id}>
            <UserRow
              user={user}
              online={online}
              nickname={nickname}
              outlined
              disabled={starting !== null}
              onClick={() => void start(user.id)}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
