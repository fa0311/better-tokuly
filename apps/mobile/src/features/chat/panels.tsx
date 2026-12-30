import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, media, toMillis } from "@tokuly/api";
import {
  chatKeys,
  groupAsSender,
  isPassing,
  pinnedQuery,
  viewerIdIn,
  whoById,
} from "@tokuly/core/chat";
import { MEDIA_TABS, type MediaTab, sharedMediaQuery } from "@tokuly/core/chat/contents";
import { byteSize } from "@tokuly/core/format/bytes";
import { Image } from "expo-image";
import { Download, FileText, MessageSquareShare, PinOff, Play } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, View } from "react-native";
import { useDebounce } from "use-debounce";
import { IconButton } from "#/components/icon-button";
import { UserFace, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Row, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import type { MediaSaid } from "#/features/media/viewer-actions";
import { PhotoViewer, VideoModal } from "#/features/notes/media";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { VoicePlayer } from "./attachment-parts";
import { messageClient, pinMessage, useConversation, useWho } from "./data";
import { useOpenInChat } from "./jump";
import { MessageResult } from "./message-result";
import { dateTime } from "./text";

/**
 * The screens over a conversation that find messages in it, as the web's
 * panels: search, the pins and everything shared. A row brings its message
 * on screen in the conversation (`useOpenInChat`).
 */

/** Search in this conversation: messages whose text contains what was typed, newest first. */
export function ChatSearchScreen({
  conversationId,
  find = "",
}: {
  conversationId: string;
  /** Words it opens with (all the hits of a conversation, from the chat list's search). */
  find?: string;
}) {
  const { t } = useTranslation("chat");
  const accountId = useMe()?.user?.id ?? "";
  const conversation = useConversation(conversationId).data;
  const myId = viewerIdIn(conversation, accountId);
  const open = useOpenInChat(conversationId);
  const [query, setQuery] = useState(find);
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
        <SearchField
          testID="chat-search-input"
          value={query}
          onChange={setQuery}
          placeholder={t("search.placeholder")}
          label={t("panel.search")}
          autoFocus={!find}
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
            <MessageResult
              message={item}
              conversation={conversation}
              myId={myId}
              onOpen={() => void open(item.id)}
            />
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
  const accountId = useMe()?.user?.id ?? "";
  const conversation = useConversation(conversationId);
  const myId = viewerIdIn(conversation.data, accountId);
  const open = useOpenInChat(conversationId);
  const accepted = conversation.data?.viewer?.requestState === chat.RequestState.ACCEPTED;
  const pinned = useInfiniteQuery(pinnedQuery(messageClient, conversationId));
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
            conversation={conversation.data}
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

type SharedVisual = chat.SharedMedia & { attachment: media.Attachment };

function SharedMedia({ conversationId, tab }: { conversationId: string; tab: MediaTab }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const conversation = useConversation(conversationId);
  const who = useWho(conversationId);
  const nameOf = useNameOf();
  const open = useOpenInChat(conversationId);
  const accountId = useMe()?.user?.id ?? "";
  const myId = viewerIdIn(conversation.data, accountId);
  /** The photo the viewer opened at, by its place among the photos; the video playing. */
  const [viewing, setViewing] = useState<number>();
  const [playing, setPlaying] = useState<SharedVisual>();
  /** The photo or video in view now. */
  const [shown, setShown] = useState<SharedVisual>();
  // The list does not say whether one goes away again (a POV answer): its message does.
  const message = useQuery({
    queryKey: chatKeys.message(shown?.messageId ?? ""),
    queryFn: async ({ signal }) =>
      (await messageClient().getMessage({ messageId: shown?.messageId }, { signal })).message ??
      null,
    enabled: shown !== undefined,
  }).data;
  const shared = useInfiniteQuery({
    ...sharedMediaQuery(messageClient, conversationId, tab),
  });
  const items = (shared.data?.pages.flatMap((page) => page.items) ?? []).filter(
    (item): item is SharedVisual => item.attachment !== undefined,
  );
  // Nobody's is what was posted as the group.
  const senderOf = (id: string) => {
    if (!conversation.data) return undefined;
    return id ? whoById(conversation.data, id, who) : groupAsSender(conversation.data);
  };

  if (shared.isPending) return <Spinner />;
  if (shared.isLoadingError)
    return (
      <View className="px-4">
        <LoadFailed error={shared.error} namespace="chat" retry={() => void shared.refetch()} />
      </View>
    );
  if (items.length === 0)
    return <EmptyState emoji={EMPTY_EMOJI[tab]} title={t(`media.empty.${tab}`)} />;

  if (tab === "visual") {
    const isVideo = (item: SharedVisual) => item.attachment.kind === media.AssetKind.VIDEO;
    const photos = items.filter((item) => !isVideo(item));
    const said = (item: SharedVisual | undefined): MediaSaid | undefined =>
      message && message.id === item?.messageId
        ? { from: "message", mine: item.senderId === myId, passing: isPassing(message) }
        : undefined;
    const captionOf = (item: SharedVisual | undefined) => {
      const sender = item && senderOf(item.senderId);
      return [sender && nameOf({ user: sender }), item && dateTime(toMillis(item.createdAt))]
        .filter(Boolean)
        .join(" · ");
    };
    const show = (item: SharedVisual) => {
      setShown(item);
      if (isVideo(item)) setPlaying(item);
      else setViewing(photos.indexOf(item));
    };
    return (
      <>
        <FlashList
          data={items}
          numColumns={3}
          keyExtractor={(item) => `${item.messageId}:${item.attachment.assetId}`}
          renderItem={({ item }) => {
            const moving = isVideo(item);
            const { image, video: info } = item.attachment;
            return (
              <Pressable
                testID={`media-${item.messageId}`}
                accessibilityRole="button"
                accessibilityLabel={t(moving ? "media.openVideo" : "media.openPhoto")}
                onPress={() => show(item)}
                onLongPress={() => void open(item.messageId)}
                className="aspect-square flex-1 p-0.5"
              >
                <Image
                  source={pictureUrl(moving ? info?.poster : image, 130)}
                  contentFit="cover"
                  style={{ flex: 1, borderRadius: 10 }}
                />
                {moving && (
                  <View className="absolute inset-0 items-center justify-center">
                    <View className="rounded-full bg-black/60 p-2">
                      <Play color="#ffffff" fill="#ffffff" size={18} />
                    </View>
                  </View>
                )}
              </Pressable>
            );
          }}
          onEndReached={() => loadMore(shared)}
          ListFooterComponent={<LoadMore query={shared} />}
        />
        <PhotoViewer
          attachments={photos.map((item) => item.attachment)}
          index={viewing}
          said={(at) => said(photos[at])}
          caption={(at) => captionOf(photos[at])}
          onMove={(at) => setShown(photos[at])}
          onClose={() => setViewing(undefined)}
        />
        {playing && (
          <VideoModal
            attachment={playing.attachment}
            said={said(playing)}
            onClose={() => setPlaying(undefined)}
          />
        )}
      </>
    );
  }

  return (
    <FlashList
      data={items}
      keyExtractor={(item) => `${item.messageId}:${item.attachment.assetId}`}
      renderItem={({ item }) => {
        const { attachment } = item;
        const sender = senderOf(item.senderId);
        const name = sender && nameOf({ user: sender });
        const date = dateTime(toMillis(item.createdAt));
        const show = (
          <IconButton
            testID={`media-show-${item.messageId}`}
            label={t("media.showInChat")}
            icon={<MessageSquareShare size={20} color={colors["ink-soft"]} />}
            onPress={() => void open(item.messageId)}
          />
        );
        if (tab === "audio")
          return (
            <Row
              testID={`media-${item.messageId}`}
              leading={sender && <UserFace user={sender} size="sm" link={false} />}
              title={name}
              note={date}
              below={<VoicePlayer attachment={attachment} mine={false} />}
            >
              {show}
            </Row>
          );
        return (
          <Row
            testID={`media-${item.messageId}`}
            accessibilityHint={t("media.download")}
            disabled={!attachment.url}
            onPress={() => void Linking.openURL(new URL(attachment.url, SERVER_URL).href)}
            leading={<FileText size={20} color={colors.ink} />}
            title={attachment.fileName || t("preview.file")}
            note={[byteSize(attachment.sizeBytes), name, date].filter(Boolean).join(" · ")}
            trailing={<Download size={18} color={colors["ink-faint"]} />}
          >
            {show}
          </Row>
        );
      }}
      onEndReached={() => loadMore(shared)}
      ListFooterComponent={<LoadMore query={shared} />}
    />
  );
}
