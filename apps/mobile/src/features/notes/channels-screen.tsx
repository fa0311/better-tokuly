import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import { type ChannelTab, channelQueries, refreshChannel, storeChannel } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Image } from "expo-image";
import { router, Stack } from "expo-router";
import { Settings } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDebounce } from "use-debounce";
import { IconButton } from "#/components/icon-button";
import { useHandleOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, Gone, NotRead, notRead, Page, Spinner } from "#/components/page";
import { RelationButton } from "#/components/relation-button";
import { SearchField } from "#/components/search-field";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useCreateSubject } from "#/features/create/store";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { ChannelForm } from "./channel-form";
import { ChannelNoteTools } from "./channel-note-tools";
import { asAccount } from "./data";
import { NoteList } from "./note-list";

const channelClient = () => api().service(notes.NoteChannelService);
const NS = "channels";

/**
 * `/notes/channels`: the channel directory — featured, followed and
 * managed channels, searchable by name — and making one. The queries are
 * `@tokuly/core/notes`'s, as on the web.
 */
const EMPTY = {
  featured: "noteChannels",
  followed: "noteChannelsFollowed",
  managed: "noteChannelsManaged",
} as const;

export function ChannelsScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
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
      <ScrollView
        testID="channels"
        contentContainerClassName="gap-3 px-4 pt-4 pb-12"
        keyboardShouldPersistTaps="handled"
      >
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
              of={EMPTY[tab]}
              runs={{
                noteChannel: () => router.push("/notes/new-channel"),
                findChannels: () => setTab("featured"),
              }}
            />
          )
        ) : (
          <>
            {rows.map((channel) => (
              <Pressable
                key={channel.id}
                testID={`channel-${channel.id}`}
                accessibilityRole="button"
                onPress={() => router.push(`/notes/channels/${channel.id}`)}
                className="flex-row items-center gap-3 rounded-card bg-surface p-3"
                style={sticker(colors, "sm")}
              >
                <View
                  className="size-12 items-center justify-center rounded-2xl border-2 border-ink"
                  style={{ backgroundColor: channel.color || colors.brand }}
                >
                  <Text className="text-xl">📺</Text>
                </View>
                <View className="flex-1 gap-0.5">
                  <Text numberOfLines={1} className="font-black text-ink">
                    {channel.name}
                  </Text>
                  {channel.description ? (
                    <Text numberOfLines={1} className="text-sm text-ink-soft">
                      {channel.description}
                    </Text>
                  ) : null}
                  <Text className="text-xs font-bold text-ink-faint">
                    {[
                      t("followers", { count: Number(channel.followerCount) }),
                      channel.following ? t("following") : "",
                      channel.archived ? t("archived") : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
              </Pressable>
            ))}
            <LoadMore button query={list} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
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
  const timeline = useInfiniteQuery(channelQueries.timeline(channelClient, channelId));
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
  useCreateSubject(() =>
    signedIn && channel.data && !channel.data.archived ? { note: { channel: channelId } } : {},
  );
  if (notRead(channel)) return <NotRead query={channel} namespace="channels" />;
  const data = channel.data;
  if (!data) return <Gone />;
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
      {manager && (
        <Stack.Screen
          options={{
            headerRight: () => (
              <IconButton
                testID="channel-settings-open"
                look="bar"
                label={t("settings")}
                icon={<Settings size={20} color={colors.ink} />}
                onPress={() => router.push(`/notes/channel-settings/${channelId}`)}
              />
            ),
          }}
        />
      )}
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
            emoji="🫧"
            title={t("timelineEmpty")}
            body={data.archived ? undefined : t("timelineEmptyBody")}
          />
        }
        refreshing={pull.refreshing}
        onRefresh={pull.onRefresh}
        onEndReached={() => loadMore(timeline)}
        header={
          <View className="gap-3 px-4 pt-4 pb-3">
            {data.banner && (
              <Image
                testID="channel-banner"
                source={pictureUrl(data.banner, 960)}
                contentFit="cover"
                style={{ width: "100%", aspectRatio: 3, borderRadius: 20 }}
              />
            )}
            <View
              className="gap-2 rounded-card p-4"
              style={[{ backgroundColor: data.color || colors.brand }, sticker(colors)]}
            >
              <Text className="text-2xl font-black" style={{ color: INK_ON_BRIGHT }}>
                {data.name}
              </Text>
              {data.description ? (
                <Text className="text-sm font-bold" style={{ color: INK_ON_BRIGHT }}>
                  {data.description}
                </Text>
              ) : null}
              <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT, opacity: 0.8 }}>
                {[
                  t("followers", { count: Number(data.followerCount) }),
                  t("noteCount", { count: Number(data.noteCount) }),
                  data.owner ? `${t("owner")}: ${handleOf({ user: data.owner })}` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </View>
            {data.archived ? (
              <Text className="rounded-2xl bg-surface-2 px-3 py-2 text-sm text-ink-soft">
                {t("archivedNotice")}
              </Text>
            ) : (
              signedIn && (
                <View className="flex-row gap-2">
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
                              destructive: true,
                              onPress: () => follow.mutate(false),
                            },
                          ]
                        : undefined
                    }
                  />
                </View>
              )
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
