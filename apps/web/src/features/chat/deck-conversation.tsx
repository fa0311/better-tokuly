import { useState } from "react";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Nothing } from "#/features/create/nothing";
import { type DeckParams, useDeckColumnTitle } from "#/seams/deck";
import { useMe } from "#/stores/session";
import { ConversationAvatar } from "./conversation-avatar";
import { ConversationScreen } from "./conversation-screen";
import { useConversation, useConversationList } from "./conversations";
import { NewChatDialog } from "./new-chat-dialog";
import { useTitleOf } from "./people";

/** A conversation in a deck column: the same screen as on the chat page, named after it. */
export function ConversationColumn({ params }: { params: DeckParams }) {
  const titleOf = useTitleOf();
  const conversationId = params.conversationId ?? "";
  const myId = useMe()?.user?.id ?? "";
  const conversation = useConversation(conversationId);
  useDeckColumnTitle(conversation.data ? titleOf(conversation.data, myId) : undefined);
  return <ConversationScreen conversationId={conversationId} column />;
}

/** One of the viewer's conversations, most recent first. */
export function ConversationPicker({
  onPick,
}: {
  onPick(params: DeckParams, title: string): void;
}) {
  const titleOf = useTitleOf();
  const [creating, setCreating] = useState(false);
  const myId = useMe()?.user?.id ?? "";
  const list = useConversationList("inbox");
  if (notRead(list))
    return (
      <NotRead
        query={list}
        loading={
          <div className="flex flex-col gap-2" aria-busy>
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-14" />
            ))}
          </div>
        }
      />
    );
  const conversations = list.data?.pages.flatMap((page) => page.conversations) ?? [];
  if (conversations.length === 0)
    return (
      <>
        <Nothing of="chats" runs={{ newChat: () => setCreating(true) }} />
        <NewChatDialog
          open={creating}
          onOpenChange={setCreating}
          onOpen={(conversationId) => onPick({ conversationId }, "")}
        />
      </>
    );
  return (
    <div className="flex flex-col gap-0.5">
      {conversations.map((conversation) => {
        const title = titleOf(conversation, myId);
        return (
          <Row
            key={conversation.id}
            leading={<ConversationAvatar conversation={conversation} myId={myId} size="sm" />}
            title={title}
            onClick={() => onPick({ conversationId: conversation.id }, title)}
          />
        );
      })}
      <LoadMore query={list} />
    </div>
  );
}
