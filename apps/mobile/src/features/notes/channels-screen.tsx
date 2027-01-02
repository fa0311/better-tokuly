import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import {
  CHANNELS_EMPTY,
  type ChannelTab,
  channelQueries,
  notesOfChannel,
  refreshChannel,
  storeChannel,
  withReactions,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { router, Stack } from "expo-router";
import { Settings, UserMinus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { OwnPicture } from "#/components/being-checked";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { useHandleOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, Gone, NotRead, notRead, Page, Spinner } from "#/components/page";
import { RelationButton } from "#/components/relation-button";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { SearchField } from "#/components/search-field";
import { ShortText } from "#/components/short-text";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useCreateSubject } from "#/features/create/store";
import { loadEngagement } from "#/features/engagement/data";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { ChannelForm } from "./channel-form";
import { ChannelNoteTools } from "./channel-note-tools";
import { composeHref } from "./compose-href";
import { asAccount } from "./data";
import { NoteList } from "./note-list";

const channelClient = () => api().service(notes.NoteChannelService);
const NS = "channels";

/**
 * `/notes/channels`: the channel directory — featured, followed and
 * managed channels, searchable by name — and making one. The queries are
 * `@tokuly/core/notes`'s, as on the web.
 */

export function ChannelsScreen() {
  const { t } = useTranslation(NS);
  const me = useMe();
  const signedIn = Boolean(me?.user);
  const [tab, setTab] = useState<ChannelTab>("featured");
  const [typed, setTyped] = useState("");
  // The request follows the typing a moment later.
  const [query] = useDebounce(typed.trim(), 300);
  const list = useInfiniteQuery(channelQueries.list(channelClient, tab, query));
  const rows = list.data?.pages.flatMap((page) => page.channels) ?? [];
  const tabs: ChannelTab[] = signedIn ? ["featured", "followed", "managed"] : ["featured"];
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      {signedIn && (
        <NewButton testID="channels-create" onPress={() => router.push("/notes/new-channel")}>
          {t("create")}
        </NewButton>
      )}
      <ScrollView testID="channels" contentContainerClassName="gap-3 px-4 pt-4 pb-12">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("lead")}</Text>
        <SearchField
          testID="channels-search"
          value={typed}
          onChange={setTyped}
          placeholder={t("search")}
        />
        {tabs.length > 1 && (
          <Tabs
            testID="channels-tab"
            items={tabs.map((value) => ({ value, label: t(`tabs.${value}`) }))}
            value={tab}
            onChange={setTab}
          />
        )}
        {notRead(list) ? (
          <NotRead query={list} loading={<Spinner />} />
        ) : rows.length === 0 ? (
          query ? (
            <EmptyState emoji="📺" title={t("empty.search", { query })} />
          ) : (
            <Nothing
              of={CHANNELS_EMPTY[tab]}
              runs={{
                noteChannel: () => router.push("/notes/new-channel"),
                findChannels: () => setTab("featured"),
              }}
            />
          )
        ) : (
          <>
            {rows.map((channel) => (
              <ChannelRow key={channel.id} channel={channel} />
            ))}
            <LoadMore button query={list} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/** The dot of a channel's colour (the brand's when it has none), as the web's. */
function ChannelDot({ color, className }: { color: string; className: string }) {
  const { colors } = useTheme();
  return (
    <View
      className={`rounded-full border border-ink ${className}`}
      style={{ backgroundColor: color || colors.brand }}
    />
  );
}

/** A channel's picture, or its colour, across the top of its card. */
function ChannelStrip({
  channel,
  width,
  className,
  testID,
}: {
  channel: notes.NoteChannel;
  /** Of the picture that is fetched. */
  width: number;
  className: string;
  testID?: string;
}) {
  return (
    <View
      className={`bg-surface-2 ${className}`}
      style={channel.color ? { backgroundColor: channel.color } : undefined}
    >
      {channel.banner && (
        <OwnPicture
          testID={testID}
          image={channel.banner}
          mine={channel.isOwner || channel.isModerator}
          source={pictureUrl(channel.banner, width)}
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      )}
    </View>
  );
}

/** A channel in the directory, as the web's: its picture or colour, its name, what it is about and its numbers. */
function ChannelRow({ channel }: { channel: notes.NoteChannel }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  return (
    <Pressable
      testID={`channel-${channel.id}`}
      accessibilityRole="link"
      onPress={() => router.push(`/notes/channels/${channel.id}`)}
      className="overflow-hidden rounded-card bg-surface active:bg-surface-2"
      style={sticker(colors)}
    >
      <ChannelStrip channel={channel} className="h-12" width={640} />
      <View className="gap-1 px-4 py-3">
        <View className="flex-row items-center gap-2">
          <ChannelDot color={channel.color} className="size-2.5" />
          <ShortText numberOfLines={1} className="shrink text-base font-black text-ink">
            {channel.name}
          </ShortText>
          {channel.archived && <Chip tone="gray">{t("archived")}</Chip>}
        </View>
        {channel.description ? (
          <Text numberOfLines={2} className="text-sm text-ink-soft">
            {channel.description}
          </Text>
        ) : null}
        <Text className="text-xs font-bold text-ink-faint">
          {[
            t("followers", { count: Number(channel.followerCount) }),
            t("noteCount", { count: Number(channel.noteCount) }),
          ].join(" · ")}
        </Text>
      </View>
    </Pressable>
  );
}

/**
 * `/notes/channels/<id>`: a channel — its banner, name, colour, description and
 * counts, following it, posting into it — and its notes, the pinned ones
 * first. Who runs it also has its settings, and pins and takes out notes.
 */
export function ChannelScreen({ channelId }: { channelId: string }) {
  const handleOf = useHandleOf();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const signedIn = Boolean(useMe()?.user);
  const channel = useQuery(channelQueries.channel(channelClient, channelId));
  const timeline = useInfiniteQuery(
    withReactions(
      loadEngagement,
      channelQueries.timeline(channelClient, channelId),
      notesOfChannel,
    ),
  );
  const pull = usePullRefresh(() => refreshChannel(queryClient, channelId));
  const follow = useMutation({
    mutationFn: (following: boolean) => {
      // Both requests as the account that tapped (taken before the first await).
      const client = channelClient();
      return asAccount(async () => {
        if (following) return (await client.followChannel({ channelId })).channel!;
        await client.unfollowChannel({ channelId });
        return (await client.getChannel({ channelId })).channel!;
      });
    },
    onSuccess: (updated, following) => {
      if (!updated) return;
      storeChannel(queryClient, updated);
      say(NOTES_ANSWERS, following ? "channels:followed" : "channels:unfollowed");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });
  const canPost = signedIn && channel.data !== undefined && !channel.data.archived;
  useCreateSubject(() => (canPost ? { note: { channel: channelId } } : {}));
  const onward = (
    <Button onPress={() => router.replace("/notes/channels")}>{t("backToList")}</Button>
  );
  if (notRead(channel)) return <NotRead query={channel} namespace="channels" gone={onward} />;
  const data = channel.data;
  if (!data) return <Gone action={onward} />;
  const manager = data.isOwner || data.isModerator;
  const pages = timeline.data?.pages ?? [];
  const pinned = pages[0]?.pinned ?? [];
  const pinnedIds = new Set([...data.pinnedNoteIds, ...pinned.map((note) => note.id)]);
  const list = [
    ...pinned,
    ...pages.flatMap((page) => page.entries.flatMap((entry) => (entry.note ? [entry.note] : []))),
  ].filter((note, index, all) => all.findIndex((other) => other.id === note.id) === index);
  return (
    <View className="flex-1 bg-bg" testID="channel-screen">
      <Stack.Screen
        options={{
          title: data.name,
          headerRight: manager
            ? () => (
                <IconButton
                  testID="channel-settings-open"
                  look="bar"
                  label={t("settings")}
                  icon={<Settings size={20} color={colors.ink} />}
                  onPress={() => router.push(`/notes/channel-settings/${channelId}`)}
                />
              )
            : undefined,
        }}
      />
      <NoteList
        markOf={(note) => (pinnedIds.has(note.id) ? t("pinned") : undefined)}
        toolsOf={
          manager
            ? (note) => (
                <ChannelNoteTools
                  channelId={channelId}
                  note={note}
                  pinned={pinnedIds.has(note.id)}
                />
              )
            : undefined
        }
        notes={list}
        query={timeline}
        empty={
          <EmptyState
            emoji="🌱"
            title={t("timelineEmpty")}
            body={canPost ? t("timelineEmptyBody") : undefined}
            action={
              canPost ? (
                <Button
                  testID="channel-post"
                  onPress={() => router.push(composeHref({ channel: channelId }))}
                >
                  {t("post")}
                </Button>
              ) : undefined
            }
          />
        }
        refreshing={pull.refreshing}
        onRefresh={pull.onRefresh}
        onEndReached={() => loadMore(timeline)}
        header={
          <View className="gap-3 px-4 pt-4 pb-3">
            {/* As on the web: the picture, or the colour, is a strip of its own, and every word is on the card. */}
            <View
              testID="channel-card"
              className="overflow-hidden rounded-card bg-surface"
              style={sticker(colors)}
            >
              <ChannelStrip channel={data} testID="channel-banner" className="h-28" width={960} />
              <View className="gap-1.5 p-4">
                <Heading
                  level={1}
                  oneLine
                  icon={<ChannelDot color={data.color} className="size-3.5" />}
                >
                  {data.name}
                </Heading>
                {data.description ? (
                  <Text className="text-sm text-ink-soft">{data.description}</Text>
                ) : null}
                <Text className="text-xs font-bold text-ink-faint">
                  {[
                    t("followers", { count: Number(data.followerCount) }),
                    t("noteCount", { count: Number(data.noteCount) }),
                    data.owner ? `${t("owner")}: ${handleOf({ user: data.owner })}` : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
                {signedIn && (
                  <View className="flex-row gap-2 pt-1.5">
                    <RelationButton
                      testID="channel-follow"
                      kind="follow"
                      state={data.following ? "active" : "none"}
                      size="sm"
                      loading={follow.isPending}
                      onPress={() => follow.mutate(true)}
                      actionsTitle={data.name}
                      actions={
                        data.following
                          ? [
                              {
                                key: "unfollow",
                                label: t("unfollow"),
                                icon: <UserMinus size={20} color={colors["word-danger"]} />,
                                destructive: true,
                                onPress: () => follow.mutate(false),
                              },
                            ]
                          : undefined
                      }
                    />
                  </View>
                )}
              </View>
            </View>
            {data.archived && (
              <Text className="rounded-2xl bg-surface-2 px-3 py-2 text-sm text-ink-soft">
                {t("archivedNotice")}
              </Text>
            )}
          </View>
        }
      />
    </View>
  );
}

/** `/notes/new-channel`: a channel's fields; it opens once made. */
export function NewChannelScreen() {
  return (
    <Page testID="new-channel">
      <ChannelForm onSaved={(channel) => router.replace(`/notes/channels/${channel.id}`)} />
    </Page>
  );
}
