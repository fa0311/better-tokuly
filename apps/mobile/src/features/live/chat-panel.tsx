import { live } from "@tokuly/api";
import {
  activeHighlights,
  canSendGift,
  mentionOf,
  pinnedFor,
  pollVisible,
} from "@tokuly/core/live";
import { Pin, X } from "lucide-react-native";
import { type ReactNode, type RefObject, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type HostInstance, Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { useNameOf, useNewest } from "#/components/identity";
import { LineMenus } from "#/components/message";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { FlatList, ScrollView } from "#/components/scroll-view";
import { StandsOnTop, useKeepsFoot } from "#/components/stands-on-top";
import { toast } from "#/components/toast";
import { UnderHead } from "#/components/under-head";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { useChatActions } from "./actions";
import { ChatLine, GiftBubble } from "./chat-line";
import { ChatComposer, type ComposerHandle } from "./composer";
import { chatClient, useBlockedIds, useGiftTiers } from "./data";
import { GiftSheet } from "./gift-sheet";
import { StreamPoll } from "./poll";
import { useChatMessages } from "./room";

const { StreamStatus } = live;

/** The message a streamer or moderator pinned to the top of the chat. */
function PinnedMessage({ stream, pinned }: { stream: live.Stream; pinned: live.ChatMessage }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const unpin = async () => {
    try {
      await asAccount(() => chatClient().unpinChatMessage({ streamId: stream.summary?.id ?? "" }));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "live" }));
    }
  };
  return (
    // Drawn by hand: the pinned message over the chat.
    <View
      testID="pinned-message"
      className="mx-3 mt-2 flex-row items-start gap-2 rounded-2xl bg-brand-soft px-3 py-2"
    >
      <Pin size={16} color="#5f3df0" accessibilityLabel={t("chat.pinnedLabel")} />
      <Text className="min-w-0 flex-1 text-sm text-ink">
        <Text className="font-black text-brand-strong">{nameOf({ author: pinned.author })} </Text>
        {pinned.text}
      </Text>
      {stream.viewer?.isModerator && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("chat.unpin")}
          onPress={() => void unpin()}
          className="p-1"
        >
          <X size={16} color="#5d5778" />
        </Pressable>
      )}
    </View>
  );
}

/** The gifts that are still highlighted, as chips above the chat; a tap shows the whole gift. */
function Highlights({ gifts, tiers }: { gifts: live.ChatMessage[]; tiers: live.GiftTier[] }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const [open, setOpen] = useState<string | null>(null);
  const shown = gifts.find((gift) => gift.id === open);
  return (
    <View testID="gift-highlights" className="mt-2 gap-2">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-1.5 px-3">
          {gifts.map((gift) => (
            <Pressable
              key={gift.id}
              accessibilityRole="button"
              accessibilityLabel={t("gift.highlightBy", { name: nameOf({ author: gift.author }) })}
              accessibilityState={{ expanded: open === gift.id }}
              onPress={() => setOpen(open === gift.id ? null : gift.id)}
            >
              <GiftBubble message={gift} tiers={tiers} compact />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      {shown && (
        <View className="mx-3">
          <GiftBubble message={shown} tiers={tiers} />
        </View>
      )}
    </View>
  );
}

/**
 * The chat's title, with slow mode beside it while it is on. It keeps its height either way, over a replay, and while
 * the stream is read: the small player of a call hangs under it.
 */
export function ChatHeader({
  title,
  stream,
  children,
}: {
  title: string;
  stream?: live.Stream;
  children?: ReactNode;
}) {
  const { t } = useTranslation("live");
  const slow = stream?.chat?.slowModeSeconds ?? 0;
  return (
    <View className="min-h-9 flex-row items-center gap-2 border-b-2 border-line pr-2 pl-4">
      <Heading level={3} inLine="fills">
        {title}
      </Heading>
      {slow > 0 && (
        <View testID="slow-mode">
          <Chip>{t("chat.slowBadge", { count: slow })}</Chip>
        </View>
      )}
      {children}
    </View>
  );
}

/**
 * The live chat of a stream: its title, the pinned message, highlighted gifts
 * and the open poll on top, the lines (newest at the bottom), and the composer
 * with the gift button.
 */
export function LiveChat({
  stream,
  headerActions,
  notices = [],
  field,
  foot,
}: {
  stream: live.Stream;
  /** The field, for the page around it. */
  field?: RefObject<ComposerHandle | null>;
  /** What stands where the field was, once nobody can write any more. */
  foot?: ReactNode;
  /** What the page has to say over the lines, before the chat's own; what is not there is false. */
  notices?: ReactNode[];
  /** Buttons at the end of the title's row. */
  headerActions?: ReactNode;
}) {
  const { t } = useTranslation("live");
  const me = useMe();
  const streamId = stream.summary?.id ?? "";
  const status = stream.summary?.status;
  const chat = useChatMessages(streamId);
  const tiers = useGiftTiers().data?.tiers ?? [];
  const now = useNow(1000);
  const own = useRef<ComposerHandle>(null);
  const composer = field ?? own;
  const [gifting, setGifting] = useState(false);
  // The newest lines and the field are at its foot.
  const chatBox = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(chatBox);

  const viewer = stream.viewer;
  const writable = status === StreamStatus.UPCOMING || status === StreamStatus.LIVE;
  const canGift = canSendGift(stream);
  const poll = pollVisible(stream.activePoll, now) ? stream.activePoll : undefined;
  const pinned = pinnedFor(stream, useBlockedIds().data);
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
      />
    ),
  ];
  const selfHandle = me?.user?.handle.toLowerCase();
  const newest = useNewest();
  const mention = (message: live.ChatMessage) =>
    composer.current?.insert(mentionOf(message, newest));
  const onMention = writable ? mention : undefined;
  const { menuOf, sheets } = useChatActions({ stream, selfId: me?.user?.id, onMention });
  // Newest first for the inverted list, so the newest line sits on the composer.
  const lines = [...(chat.data ?? [])].reverse();

  return (
    <View
      ref={chatBox}
      collapsable={false}
      onLayout={keepsFoot}
      testID="live-chat"
      className="min-h-0 flex-1 bg-surface"
    >
      <StandsOnTop>
        <ChatHeader title={t("chat.title")} stream={stream}>
          {headerActions}
        </ChatHeader>
      </StandsOnTop>
      <UnderHead over={over}>
        {(room) =>
          notRead(chat) ? (
            <View className="flex-1">
              <NotRead query={chat} />
            </View>
          ) : (
            <LineMenus holds={(id) => lines.some((line) => line.id === id)}>
              {lines.length === 0 ? (
                <View className="flex-1 justify-center">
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
                </View>
              ) : (
                <FlatList
                  testID="live-chat-lines"
                  inverted
                  data={lines}
                  keyExtractor={(message) => message.id}
                  contentContainerClassName="pt-2"
                  // Turned over: its end is at the top.
                  contentContainerStyle={{ paddingBottom: 8 + room }}
                  renderItem={({ item }) => (
                    <ChatLine
                      message={item}
                      tiers={tiers}
                      selfHandle={selfHandle}
                      onMention={onMention}
                      menu={() => menuOf(item)}
                    />
                  )}
                />
              )}
            </LineMenus>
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
      {sheets}
      {canGift && <GiftSheet stream={stream} visible={gifting} onClose={() => setGifting(false)} />}
    </View>
  );
}
