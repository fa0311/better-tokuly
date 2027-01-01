import type { chat, common } from "@tokuly/api";
import { canWrite, isAnonymous, isGroup, peerOf, viewerShown } from "@tokuly/core/chat";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserName, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row, Section } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { ConversationAvatar } from "./conversation-avatar";
import { useConversationList } from "./conversations";
import { errorMessage } from "./errors";
import { useTitleOf, useWho } from "./people";
import { type Target, TargetPicker, useResolveTargets } from "./target-picker";

/** This many of the chats written in last are offered at once; the rest are a search away. */
const CHATS = 12;

/** Who the viewer is to the others of an anonymous group. */
function ShownAs({
  conversation,
  account,
}: {
  conversation: chat.Conversation;
  account: common.UserSummary;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const who = useWho(conversation.id);
  return t("shareIn.as", { name: nameOf({ user: viewerShown(conversation, account, who) }) });
}

/**
 * Where something goes on in a talk (what another app shared), the app's share screen's: the chats
 * written in last, one press each, and a search over all of them and the friends nobody wrote to yet.
 */
export function ChooseChat({ onPicked }: { onPicked(conversationId: string): void }) {
  const titleOf = useTitleOf();
  const { t } = useTranslation("chat");
  const me = useMe()?.user;
  const myId = me?.id ?? "";
  const [finding, setFinding] = useState(false);
  const list = useConversationList("inbox");
  const recent = (list.data?.pages.flatMap((page) => page.conversations) ?? [])
    .filter(canWrite)
    .slice(0, CHATS);
  return (
    <Section title={t("shareIn.chats")}>
      <Row
        leading={<Search className="size-5" aria-hidden />}
        title={t("shareIn.find")}
        leads
        onClick={() => setFinding(true)}
      />
      {notRead(list) ? (
        <NotRead query={list} compact loading={<Skeleton className="h-52" />} />
      ) : recent.length === 0 ? (
        <p className="px-4 py-3 text-sm text-ink-soft">{t("shareIn.noChats")}</p>
      ) : (
        recent.map((conversation) => (
          <Row
            key={conversation.id}
            leading={<ConversationAvatar conversation={conversation} myId={myId} />}
            title={
              isGroup(conversation) ? (
                titleOf(conversation, myId)
              ) : (
                <UserName user={peerOf(conversation, myId)} link={false} />
              )
            }
            name={titleOf(conversation, myId)}
            note={
              me &&
              isAnonymous(conversation) && <ShownAs conversation={conversation} account={me} />
            }
            onClick={() => onPicked(conversation.id)}
          />
        ))
      )}
      <PickChat open={finding} onOpenChange={setFinding} onPicked={onPicked} />
    </Section>
  );
}

/**
 * Picks the one chat something goes on in (what another app shared): the conversations and
 * friends of `TargetPicker`. `onPicked` gets the conversation, opened first where the two
 * never talked.
 */
function PickChat({
  open,
  onOpenChange,
  onPicked,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onPicked(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const resolve = useResolveTargets();
  const [targets, setTargets] = useState<Target[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) setTargets([]);
  }, [open]);

  const pick = async () => {
    setBusy(true);
    try {
      const [conversationId] = await resolve(targets);
      if (conversationId) onPicked(conversationId);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("shareIn.pick")}
      className="sm:h-[min(42rem,calc(100dvh-4rem))]"
      footer={
        <Button onClick={() => void pick()} loading={busy} disabled={targets.length !== 1}>
          {t("shareIn.open")}
        </Button>
      }
    >
      <TargetPicker selected={targets} onChange={setTargets} limit={1} />
    </Dialog>
  );
}
