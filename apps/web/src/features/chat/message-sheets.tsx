import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import { personId } from "@tokuly/core/chat";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Tabs } from "#/components/ui/tabs";
import { useTranslation } from "#/lib/use-translation";
import type { SheetPlace } from "#/lib/visit";
import { chatKeys, messageClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { useChatTimes } from "./text";

function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-12" />
      ))}
    </div>
  );
}

/** Who reacted to a message, all together or one emoji at a time. */
export function ReactionsSheet({
  message,
  place,
  onClose,
}: {
  message: chat.Message | undefined;
  place?: SheetPlace;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { who } = useConversationContext();
  // The last message stays while the sheet animates out.
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);
  const [emoji, setEmoji] = useState("");
  const messageId = shown?.id ?? "";
  const reactions = useInfiniteQuery({
    queryKey: chatKeys.reactions(messageId, emoji),
    queryFn: ({ pageParam }) =>
      messageClient().listReactions({ messageId, emoji, page: { cursor: pageParam, limit: 50 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled: message !== undefined,
  });
  if (!shown) return null;
  const total = shown.reactions.reduce((sum, reaction) => sum + reaction.count, 0);
  const rows = reactions.data?.pages.flatMap((page) => page.reactions) ?? [];

  return (
    <Dialog
      open={message !== undefined}
      place={place}
      onOpenChange={(open) => !open && onClose()}
      title={t("reactions.title")}
      className="h-[70dvh] sm:h-[32rem]"
    >
      <Tabs<string>
        className="mb-3"
        value={emoji}
        onChange={setEmoji}
        items={[
          { value: "", label: t("reactions.all", { count: total }) },
          ...shown.reactions.map((reaction) => ({
            value: reaction.emoji,
            label: `${reaction.emoji} ${reaction.count}`,
          })),
        ]}
      />
      {notRead(reactions) ? (
        <NotRead query={reactions} loading={<RowsSkeleton />} />
      ) : (
        <div className="-mx-3" data-testid="reaction-list">
          {rows.map((reaction) => (
            <Row
              key={`${personId(reaction.user)}:${reaction.emoji}`}
              leading={<Avatar user={who(reaction.user)} size="sm" />}
              title={nameOf({ user: who(reaction.user) })}
              trailing={<span className="text-2xl">{reaction.emoji}</span>}
            />
          ))}
          <LoadMore query={reactions} />
        </div>
      )}
    </Dialog>
  );
}

/** Which members of a group have read a message, and how many have not yet. */
export function ReceiptsSheet({
  message,
  place,
  onClose,
}: {
  message: chat.Message | undefined;
  place?: SheetPlace;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { dateTime } = useChatTimes();
  const [shown, setShown] = useState(message);
  if (message && message !== shown) setShown(message);
  const messageId = shown?.id ?? "";
  const receipts = useQuery({
    queryKey: chatKeys.receipts(messageId),
    queryFn: () => messageClient().listReadReceipts({ messageId }),
    enabled: message !== undefined,
    staleTime: 0,
  });
  if (!shown) return null;

  return (
    <Dialog
      open={message !== undefined}
      place={place}
      onOpenChange={(open) => !open && onClose()}
      title={t("receipts.title")}
      description={
        receipts.data
          ? t("receipts.summary", {
              read: receipts.data.receipts.length,
              unread: receipts.data.unreadMemberCount,
            })
          : undefined
      }
      className="h-[70dvh] sm:h-[32rem]"
    >
      {notRead(receipts) ? (
        <NotRead query={receipts} loading={<RowsSkeleton />} />
      ) : receipts.data && receipts.data.receipts.length > 0 ? (
        <div className="-mx-3" data-testid="receipt-list">
          {receipts.data.receipts.map((receipt) => (
            <Row
              key={receipt.user?.id}
              leading={<Avatar user={receipt.user} size="sm" />}
              title={nameOf({ user: receipt.user })}
              note={dateTime(toMillis(receipt.readAt))}
            />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-ink-soft">{t("receipts.none")}</p>
      )}
    </Dialog>
  );
}
