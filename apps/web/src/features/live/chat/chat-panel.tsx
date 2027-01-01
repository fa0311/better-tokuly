import { useMutation } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import {
  activeHighlights,
  canSendGift,
  mentionOf,
  pinnedFor,
  pollVisible,
} from "@tokuly/core/live";
import { BarChart3, Pin, Settings2, Users, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { toast } from "sonner";
import { UserName, useNameOf, useNewest } from "#/components/identity";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { PlainButton } from "#/components/ui/plain-button";
import { PaneSpinner } from "#/components/ui/spinner";
import { UnderHead } from "#/components/under-head";
import { EmojiText } from "#/features/emoji";
import { StampSheet } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useHeadOfPage } from "#/lib/under-bar";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useVisitSheet } from "#/lib/visit";
import { useGuest, useMe } from "#/stores/session";
import { chatClient, useBlockedIds, useGiftTiers } from "../api";
import { GiftDialog } from "../gifts/gift-dialog";
import { CreatePollDialog, StreamPoll } from "../polls";
import { useChatMessages } from "../room";
import { ChatHeader } from "./chat-header";
import { GiftBubble } from "./chat-line";
import { ChatList } from "./chat-list";
import { ChatSettingsDialog } from "./chat-settings";
import { ChatComposer, type ComposerHandle } from "./composer";
import { useChatActions } from "./moderation";
import { ViewersDialog } from "./viewers";

const { StreamStatus } = live;

/** The message a streamer or moderator pinned to the top of the chat. */
function PinnedMessage({ stream, pinned }: { stream: live.Stream; pinned: live.ChatMessage }) {
  const { t } = useTranslation("live");
  const unpin = useMutation({
    mutationFn: () => chatClient().unpinChatMessage({ streamId: stream.summary?.id ?? "" }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });
  return (
    // Drawn by hand: the pinned message over the chat.
    <div
      className="mx-3 mt-2 flex items-start gap-2 rounded-2xl bg-brand-soft px-3 py-2"
      data-testid="pinned-message"
    >
      <Pin
        className="mt-0.5 size-4 shrink-0 text-brand-strong"
        aria-label={t("chat.pinnedLabel")}
      />
      <p className="min-w-0 flex-1 text-sm leading-snug break-words">
        <span className="mr-1.5 font-black text-brand-strong">
          <UserName author={pinned.author} link={false} />
        </span>
        <EmojiText text={pinned.text} />
      </p>
      {stream.viewer?.isModerator && (
        <PlainButton
          aria-label={t("chat.unpin")}
          sending={unpin.isPending}
          onClick={() => unpin.mutate()}
          className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-surface-2"
        >
          <X className="size-4" />
        </PlainButton>
      )}
    </div>
  );
}

/** The gifts that are still highlighted, as chips above the chat; a tap shows the whole gift. */
function Highlights({ gifts, tiers }: { gifts: live.ChatMessage[]; tiers: live.GiftTier[] }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const [open, setOpen] = useState<string | null>(null);
  const shown = gifts.find((gift) => gift.id === open);
  return (
    <div className="mt-2" data-testid="gift-highlights">
      <ul
        className="scrollbar-none flex gap-1.5 overflow-x-auto px-3"
        aria-label={t("gift.highlights")}
      >
        {gifts.map((gift) => (
          <li key={gift.id} className="shrink-0">
            <button
              type="button"
              aria-expanded={open === gift.id}
              aria-label={t("gift.highlightBy", { name: nameOf({ author: gift.author }) })}
              onClick={() => setOpen(open === gift.id ? null : gift.id)}
            >
              <GiftBubble message={gift} tiers={tiers} compact />
            </button>
          </li>
        ))}
      </ul>
      {shown && <GiftBubble message={shown} tiers={tiers} className="mx-3 mt-2" />}
    </div>
  );
}

function HeaderButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick(): void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-ink"
    >
      {children}
    </button>
  );
}

/**
 * The live chat of a stream: the pinned message, highlighted gifts and the
 * open poll on top, the scrolling lines, and the composer. The streamer and
 * moderators get the viewer list, the chat rules and polls from its header.
 */
export function LiveChat({
  stream,
  className,
  header = true,
  notices = [],
  foot,
}: {
  stream: live.Stream;
  className?: string;
  /** What stands where the field was, once nobody can write any more. */
  foot?: ReactNode;
  /** What the page has to say over the lines, before the chat's own; what is not there is false. */
  notices?: ReactNode[];
  /** The title row; off where the page around it has one already. */
  header?: boolean;
}) {
  const { t } = useTranslation("live");
  const me = useMe();
  const guest = useGuest();
  const streamId = stream.summary?.id ?? "";
  const status = stream.summary?.status;
  const viewers = useVisitSheet<true>(`stream viewers ${streamId}`);
  const chat = useChatMessages(streamId);
  const tiers = useGiftTiers().data?.tiers ?? [];
  const now = useNow(1000);
  const composer = useRef<ComposerHandle>(null);
  const [gifting, setGifting] = useState(false);
  const [settings, setSettings] = useState(false);
  const [polling, setPolling] = useState(false);
  const [stampId, setStampId] = useState<string>();
  // The newest lines and the field are at its foot.
  const head = useHeadOfPage<HTMLDivElement>();

  const viewer = stream.viewer;
  const writable = status === StreamStatus.UPCOMING || status === StreamStatus.LIVE;
  const canGift = canSendGift(stream);
  const poll = pollVisible(stream.activePoll, now) ? stream.activePoll : undefined;
  const pinned = pinnedFor(stream, useBlockedIds(Boolean(stream.viewer)).data);
  const gifts = activeHighlights(stream.highlightedGifts, now);
  const over = [
    ...notices,
    pinned && <PinnedMessage key="pinned" stream={stream} pinned={pinned} />,
    gifts.length > 0 && <Highlights key="gifts" gifts={gifts} tiers={tiers} />,
    poll && (
      <StreamPoll
        key="poll"
        poll={poll}
        canVote={Boolean(viewer) && writable}
        canManage={Boolean(viewer?.isModerator)}
        className="mx-3 mt-2"
      />
    ),
  ];
  const newest = useNewest();
  const mention = (message: live.ChatMessage) =>
    composer.current?.insert(mentionOf(message, newest));
  const lines = useChatActions({
    stream,
    selfId: me?.user?.id,
    onMention: writable ? mention : undefined,
  });

  return (
    <section
      className={cn("flex min-h-0 flex-col bg-surface", className)}
      aria-label={t("chat.title")}
      data-testid="live-chat"
    >
      <div ref={head} className="shrink-0">
        {header && (
          <ChatHeader title={t("chat.title")}>
            {stream.chat && stream.chat.slowModeSeconds > 0 && (
              <span className="mr-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-soft">
                {t("chat.slowBadge", { count: stream.chat.slowModeSeconds })}
              </span>
            )}
            {viewer?.isModerator && writable && (
              <>
                <HeaderButton label={t("poll.create")} onClick={() => setPolling(true)}>
                  <BarChart3 className="size-5" />
                </HeaderButton>
                <HeaderButton label={t("viewersList.open")} onClick={() => viewers.show(true)}>
                  <Users className="size-5" />
                </HeaderButton>
              </>
            )}
            {viewer?.isOwner && writable && (
              <HeaderButton label={t("chatSettings.open")} onClick={() => setSettings(true)}>
                <Settings2 className="size-5" />
              </HeaderButton>
            )}
          </ChatHeader>
        )}
      </div>
      <UnderHead over={over}>
        {(room) =>
          notRead(chat) ? (
            <div className="grid min-h-0 flex-1 place-items-center p-3">
              <NotRead compact query={chat} namespace="live" loading={<PaneSpinner />} />
            </div>
          ) : (
            <ChatList
              className="flex-1"
              room={room}
              messages={chat.data ?? []}
              tiers={tiers}
              selfHandle={me?.user?.handle.toLowerCase()}
              actionsOf={lines.actionsOf}
              onOpenStamp={setStampId}
              empty={
                <EmptyState
                  emoji="💬"
                  title={t(
                    !writable
                      ? "chat.emptyEndedTitle"
                      : viewer?.isOwner
                        ? "replay.emptyTitle"
                        : "chat.emptyTitle",
                  )}
                  body={
                    writable
                      ? t(viewer?.isOwner ? "chat.emptyOwnBody" : "chat.emptyBody")
                      : undefined
                  }
                />
              }
            />
          )
        }
      </UnderHead>
      {writable ? (
        <ChatComposer
          ref={composer}
          stream={stream}
          onGift={canGift ? () => setGifting(true) : undefined}
        />
      ) : (
        foot
      )}

      {lines.dialogs}
      {canGift && !guest && <GiftDialog stream={stream} open={gifting} onOpenChange={setGifting} />}
      {viewer?.isOwner && (
        <ChatSettingsDialog stream={stream} open={settings} onOpenChange={setSettings} />
      )}
      {viewer?.isModerator && (
        <>
          <ViewersDialog
            stream={stream}
            open={viewers.shown === true}
            onOpenChange={(open) => viewers.show(open || undefined)}
            place={viewers.place}
          />
          {polling && <CreatePollDialog streamId={streamId} onClose={() => setPolling(false)} />}
        </>
      )}
      <StampSheet stampId={stampId} onClose={() => setStampId(undefined)} />
    </section>
  );
}
