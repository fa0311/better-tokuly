import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { chat, type media, toMillis } from "@tokuly/api";
import { chatKeys } from "@tokuly/core/chat";
import { Image } from "expo-image";
import { FileText, Mic, PinOff } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { PhotoViewer } from "#/features/notes/media";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { messageClient, pinMessage, useConversation } from "./data";
import { useOpenInChat } from "./jump";
import { useNamedLink } from "./named-link";
import { contentText, dateTime } from "./text";

/**
 * The screens over a conversation that find messages in it, as the web's
 * panels: search, the pins and everything shared. A row brings its message
 * on screen in the conversation (`useOpenInChat`).
 */

/** One message as a row of a result list: who, when, and the start of what they said. */
function MessageResult({
  message,
  myId,
  onOpen,
  trailing,
}: {
  message: chat.Message;
  myId: string;
  onOpen(): void;
  trailing?: ReactNode;
}) {
  const link = useNamedLink(message.text);
  return (
    <View testID="message-result" className="flex-row items-center border-b border-line bg-surface">
      <Pressable
        testID={`result-${message.id}`}
        accessibilityRole="button"
        onPress={onOpen}
        className="min-h-14 flex-1 flex-row items-start gap-3 px-4 py-3 active:bg-surface-2"
      >
        <UserFace user={message.sender} size="sm" link={false} />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-baseline gap-2">
            <View className="min-w-0 shrink">
              <UserName user={message.sender} link={false} size="sm" />
            </View>
            <Text className="text-[11px] font-bold text-ink-faint">
              {dateTime(toMillis(message.createdAt))}
            </Text>
          </View>
          <Text numberOfLines={2} className="text-sm text-ink-soft">
            {contentText(message, myId, link)}
          </Text>
        </View>
      </Pressable>
      {trailing}
    </View>
  );
}

/** Search in this conversation: messages whose text contains what was typed, newest first. */
export function ChatSearchScreen({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation("chat");
  const myId = useMe()?.user?.id ?? "";
  const open = useOpenInChat(conversationId);
  const [query, setQuery] = useState("");
  // The request follows the typing a moment later.
  const [debounced] = useDebounce(query.trim(), 300);
  const results = useInfiniteQuery({
    queryKey: chatKeys.search(conversationId, debounced),
    queryFn: ({ pageParam, signal }) =>
      messageClient().searchMessages(
        { conversationId, query: debounced, page: { cursor: pageParam, limit: 30 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled: debounced.length > 0,
  });
  const messages = results.data?.pages.flatMap((page) => page.messages) ?? [];

  return (
    <View className="flex-1 bg-bg" testID="chat-search">
      <View className="px-4 pt-3 pb-2">
        <TextField
          testID="chat-search-input"
          label={t("panel.search")}
          placeholder={t("search.placeholder")}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          returnKeyType="search"
          // The screen is opened to type in it.
          autoFocus
        />
      </View>
      {!debounced ? (
        <EmptyState emoji="🔎" title={t("search.start")} />
      ) : results.isPending ? (
        <Spinner />
      ) : results.isLoadingError ? (
        <View className="px-4">
          <LoadFailed error={results.error} namespace="chat" retry={() => void results.refetch()} />
        </View>
      ) : (
        <FlashList
          data={messages}
          keyExtractor={(message) => message.id}
          renderItem={({ item }) => (
            <MessageResult message={item} myId={myId} onOpen={() => void open(item.id)} />
          )}
          onEndReached={() => loadMore(results)}
          ListEmptyComponent={<EmptyState emoji="🫥" title={t("search.empty")} />}
          ListFooterComponent={<LoadMore query={results} />}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

/** The pinned messages of the conversation, most recently pinned first; a member unpins from here. */
export function ChatPinsScreen({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const conversation = useConversation(conversationId);
  const open = useOpenInChat(conversationId);
  const accepted = conversation.data?.viewer?.requestState === chat.RequestState.ACCEPTED;
  const pinned = useInfiniteQuery({
    queryKey: chatKeys.pinned(conversationId),
    queryFn: ({ pageParam, signal }) =>
      messageClient().listPinnedMessages(
        { conversationId, page: { cursor: pageParam, limit: 30 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const messages = pinned.data?.pages.flatMap((page) => page.messages) ?? [];
  const unpin = (message: chat.Message) =>
    asAccount(() => pinMessage(queryClient, message, false)).catch((error) =>
      toast.error(errorMessage(error, { namespace: "chat" })),
    );

  if (pinned.isPending) return <Spinner />;
  if (pinned.isLoadingError)
    return (
      <View className="flex-1 bg-bg px-4 pt-4">
        <LoadFailed error={pinned.error} namespace="chat" retry={() => void pinned.refetch()} />
      </View>
    );
  return (
    <View className="flex-1 bg-bg" testID="chat-pins">
      <FlashList
        data={messages}
        keyExtractor={(message) => message.id}
        renderItem={({ item }) => (
          <MessageResult
            message={item}
            myId={myId}
            onOpen={() => void open(item.id)}
            trailing={
              accepted ? (
                <IconButton
                  testID={`unpin-${item.id}`}
                  label={t("message.unpin")}
                  icon={<PinOff size={18} color={colors["ink-soft"]} />}
                  onPress={() => void unpin(item)}
                />
              ) : undefined
            }
          />
        )}
        onEndReached={() => loadMore(pinned)}
        ListEmptyComponent={
          <EmptyState emoji="📌" title={t("pins.empty")} body={t("pins.emptyBody")} />
        }
        ListFooterComponent={<LoadMore query={pinned} />}
      />
    </View>
  );
}

type MediaTab = "visual" | "audio" | "files";
const MEDIA_TABS: MediaTab[] = ["visual", "audio", "files"];
const MEDIA_FILTER: Record<MediaTab, chat.SharedMediaFilter> = {
  visual: chat.SharedMediaFilter.VISUAL,
  audio: chat.SharedMediaFilter.AUDIO,
  files: chat.SharedMediaFilter.FILES,
};
const EMPTY_EMOJI: Record<MediaTab, string> = { visual: "🖼️", audio: "🎤", files: "📁" };

/** Everything shared in the conversation: photos and videos as a grid, voice messages and files as rows. */
export function ChatMediaScreen({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation("chat");
  const [tab, setTab] = useState<MediaTab>("visual");
  return (
    <View className="flex-1 bg-bg" testID="chat-media">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="chat-media-tab"
          items={MEDIA_TABS.map((value) => ({ value, label: t(`media.tabs.${value}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={MEDIA_TABS} value={tab} onChange={setTab}>
        {(page) => <SharedMedia conversationId={conversationId} tab={page} />}
      </TabPages>
    </View>
  );
}

function SharedMedia({ conversationId, tab }: { conversationId: string; tab: MediaTab }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const conversation = useConversation(conversationId);
  const open = useOpenInChat(conversationId);
  const [viewing, setViewing] = useState<number>();
  const shared = useInfiniteQuery({
    queryKey: chatKeys.media(conversationId, MEDIA_FILTER[tab]),
    queryFn: ({ pageParam, signal }) =>
      messageClient().listSharedMedia(
        { conversationId, filter: MEDIA_FILTER[tab], page: { cursor: pageParam, limit: 30 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const items = (shared.data?.pages.flatMap((page) => page.items) ?? []).filter(
    (item): item is chat.SharedMedia & { attachment: media.Attachment } =>
      item.attachment !== undefined,
  );
  const members = conversation.data?.members ?? [];
  const senderOf = (id: string) => members.find((member) => member.id === id);

  if (shared.isPending) return <Spinner />;
  if (shared.isLoadingError)
    return (
      <View className="px-4">
        <LoadFailed error={shared.error} namespace="chat" retry={() => void shared.refetch()} />
      </View>
    );
  if (items.length === 0)
    return <EmptyState emoji={EMPTY_EMOJI[tab]} title={t(`media.empty.${tab}`)} />;

  if (tab === "visual")
    return (
      <>
        <FlashList
          data={items}
          numColumns={3}
          keyExtractor={(item) => `${item.messageId}:${item.attachment.assetId}`}
          renderItem={({ item, index }) => (
            <Pressable
              testID={`media-${item.messageId}`}
              accessibilityRole="button"
              accessibilityLabel={t("media.openPhoto")}
              onPress={() => setViewing(index)}
              onLongPress={() => void open(item.messageId)}
              className="aspect-square flex-1 p-0.5"
            >
              <Image
                source={pictureUrl(item.attachment.image, 130)}
                contentFit="cover"
                style={{ flex: 1, borderRadius: 10 }}
              />
            </Pressable>
          )}
          onEndReached={() => loadMore(shared)}
          ListFooterComponent={<LoadMore query={shared} />}
        />
        <PhotoViewer
          attachments={items.map((item) => item.attachment)}
          index={viewing}
          onClose={() => setViewing(undefined)}
        />
      </>
    );

  return (
    <FlashList
      data={items}
      keyExtractor={(item) => `${item.messageId}:${item.attachment.assetId}`}
      renderItem={({ item }) => {
        const sender = senderOf(item.senderId);
        return (
          <Pressable
            testID={`media-${item.messageId}`}
            accessibilityRole="button"
            accessibilityHint={t("media.showInChat")}
            onPress={() => void open(item.messageId)}
            className="min-h-14 flex-row items-center gap-3 border-b border-line bg-surface px-4 py-3 active:bg-surface-2"
          >
            {tab === "audio" ? (
              <Mic size={20} color={colors.ink} />
            ) : (
              <FileText size={20} color={colors.ink} />
            )}
            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="text-sm font-bold text-ink">
                {tab === "audio" ? t("media.tabs.audio") : item.attachment.fileName}
              </Text>
              <Text numberOfLines={1} className="text-xs text-ink-soft">
                {dateTime(toMillis(item.createdAt))}
              </Text>
            </View>
            {sender && <UserFace user={sender} size="xs" link={false} />}
          </Pressable>
        );
      }}
      onEndReached={() => loadMore(shared)}
      ListFooterComponent={<LoadMore query={shared} />}
    />
  );
}
