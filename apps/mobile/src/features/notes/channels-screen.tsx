import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { Plus, Search, SquarePen } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, FlatList, Pressable, Text, TextInput, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, ErrorNote, Page, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { TextField } from "#/components/text-field";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import {
  CHANNEL_COLORS,
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_NAME_MAX,
  type ChannelTab,
  channelClient,
  storeChannel,
  useChannel,
  useChannels,
  useChannelTimeline,
  useRefreshChannel,
} from "./channels-data";
import { composeHref } from "./compose-href";
import { imageSource } from "./media";
import { NoteCard } from "./note-card";

function Dot({ color }: { color: string }) {
  return (
    <View
      className="size-3 rounded-full border border-black/10"
      style={{ backgroundColor: color || "#c9c2d8" }}
    />
  );
}

function Banner({ channel, small }: { channel: notes.NoteChannel; small?: boolean }) {
  const uri = imageSource(channel.banner, small ? 320 : 960);
  return (
    <View
      className={`${small ? "h-12" : "h-28"} bg-surface-2`}
      style={{ backgroundColor: channel.color || undefined }}
    >
      {uri && <Image source={uri} style={{ width: "100%", height: "100%" }} contentFit="cover" />}
    </View>
  );
}

/** `/notes/channels`: featured, followed and managed channels, searchable by name. */
export function ChannelsScreen() {
  const { t } = useTranslation("channels");
  const { colors } = useTheme();
  const [tab, setTab] = useState<ChannelTab>("featured");
  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);
  const channels = useChannels(tab, query);
  const rows = channels.data?.pages.flatMap((page) => page.channels) ?? [];
  return (
    <View className="flex-1 bg-bg" testID="channels-screen">
      <FlatList
        data={rows}
        keyExtractor={(channel) => channel.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <ChannelRow channel={item} />}
        onEndReached={() => {
          if (channels.hasNextPage && !channels.isFetchingNextPage) void channels.fetchNextPage();
        }}
        ListHeaderComponent={
          <View className="gap-3 px-4 pt-3 pb-3">
            <Text className="text-sm font-bold text-ink-soft">{t("lead")}</Text>
            <View className="h-11 flex-row items-center gap-2 rounded-control border-2 border-line bg-surface px-3">
              <Search size={18} color={colors["ink-soft"]} />
              <TextInput
                testID="channel-search"
                accessibilityLabel={t("search")}
                placeholder={t("search")}
                placeholderTextColor={colors["ink-faint"]}
                autoCapitalize="none"
                value={typed}
                onChangeText={setTyped}
                className="flex-1 text-base text-ink"
              />
            </View>
            <Tabs
              testID="channels-tab"
              value={tab}
              onChange={setTab}
              items={[
                { value: "featured", label: t("tabs.featured") },
                { value: "followed", label: t("tabs.followed") },
                { value: "managed", label: t("tabs.managed") },
              ]}
            />
            <Button
              testID="channel-new"
              icon={<Plus size={18} color={colors["on-brand"]} />}
              onPress={() => router.push("/notes/channels/new")}
            >
              {t("create")}
            </Button>
          </View>
        }
        ListEmptyComponent={
          channels.isPending ? (
            <Spinner />
          ) : channels.error ? (
            <View className="px-4">
              <ErrorNote>{errorMessage(channels.error, { namespace: "channels" })}</ErrorNote>
            </View>
          ) : (
            <EmptyState
              emoji="📺"
              title={query ? t("empty.search", { query }) : t(`empty.${tab}`)}
              body={query ? undefined : t(`empty.${tab}Body`)}
            />
          )
        }
        ListFooterComponent={
          <View className="h-8">{channels.isFetchingNextPage && <Spinner />}</View>
        }
      />
    </View>
  );
}

function ChannelRow({ channel }: { channel: notes.NoteChannel }) {
  const { t } = useTranslation("channels");
  return (
    <Pressable
      testID={`channel-${channel.id}`}
      accessibilityRole="button"
      onPress={() => router.push(`/notes/channels/${channel.id}`)}
      className="mx-4 mb-3 overflow-hidden rounded-card bg-surface active:bg-surface-2"
    >
      <Banner channel={channel} small />
      <View className="gap-1 px-4 py-3">
        <View className="flex-row items-center gap-2">
          <Dot color={channel.color} />
          <Text numberOfLines={1} className="flex-1 font-black text-ink">
            {channel.name}
          </Text>
          {channel.archived && <Text className="text-[11px] text-ink-soft">{t("archived")}</Text>}
        </View>
        {channel.description !== "" && (
          <Text numberOfLines={2} className="text-sm text-ink-soft">
            {channel.description}
          </Text>
        )}
        <Text className="text-xs font-bold text-ink-faint">
          {t("followers", { count: Number(channel.followerCount) })} ·{" "}
          {t("noteCount", { count: Number(channel.noteCount) })}
        </Text>
      </View>
    </Pressable>
  );
}

/** `/notes/channels/new`: creates a channel. A banner stays on the web for now. */
export function ChannelNewScreen() {
  const { t } = useTranslation("channels");
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("");
  const save = useMutation({
    mutationFn: async () =>
      (
        await channelClient().createChannel({
          name: name.trim(),
          description: description.trim(),
          color,
          bannerAssetId: "",
        })
      ).channel,
    onSuccess: (channel) => {
      if (!channel) return;
      storeChannel(queryClient, channel);
      Alert.alert(t("form.created"));
      router.replace(`/notes/channels/${channel.id}`);
    },
    onError: (error) => Alert.alert(errorMessage(error, { namespace: "channels" })),
  });
  return (
    <Page testID="channel-form-screen">
      <TextField
        testID="channel-form-name"
        label={t("form.name")}
        placeholder={t("form.namePlaceholder")}
        value={name}
        maxLength={CHANNEL_NAME_MAX}
        onChangeText={setName}
      />
      <TextField
        testID="channel-form-description"
        label={t("form.description")}
        placeholder={t("form.descriptionPlaceholder")}
        value={description}
        maxLength={CHANNEL_DESCRIPTION_MAX}
        multiline
        onChangeText={setDescription}
      />
      <View className="gap-2">
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("form.color")}</Text>
        <View className="flex-row flex-wrap gap-2">
          <ColorPick
            testID="channel-color-default"
            color=""
            selected={color === ""}
            onPick={setColor}
          />
          {CHANNEL_COLORS.map((next) => (
            <ColorPick
              key={next}
              testID={`channel-color-${next}`}
              color={next}
              selected={color === next}
              onPick={setColor}
            />
          ))}
        </View>
      </View>
      <Button
        testID="channel-form-create"
        block
        size="lg"
        disabled={!name.trim()}
        loading={save.isPending}
        onPress={() => save.mutate()}
      >
        {t("form.create")}
      </Button>
    </Page>
  );
}

function ColorPick({
  color,
  selected,
  onPick,
  testID,
}: {
  color: string;
  selected: boolean;
  onPick(color: string): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => onPick(color)}
      className={`size-10 rounded-full border-4 ${selected ? "border-ink" : "border-surface"}`}
      style={{ backgroundColor: color || "#c9c2d8" }}
    />
  );
}

/** `/notes/channels/<id>`: a channel, its pinned notes and its timeline. */
export function ChannelScreen({ channelId }: { channelId: string }) {
  const { t } = useTranslation("channels");
  const queryClient = useQueryClient();
  const channel = useChannel(channelId);
  const timeline = useChannelTimeline(channelId);
  const refresh = useRefreshChannel(channelId);
  // Posting opens the composer as a modal; returning here reads the channel again.
  useFocusEffect(useCallback(() => void refresh(), [refresh]));
  const follow = useMutation({
    mutationFn: async (following: boolean) => {
      if (following) return (await channelClient().followChannel({ channelId })).channel;
      await channelClient().unfollowChannel({ channelId });
      return (await channelClient().getChannel({ channelId })).channel;
    },
    onSuccess: (updated, following) => {
      if (updated) storeChannel(queryClient, updated);
      Alert.alert(t(following ? "followed" : "unfollowed"));
    },
    onError: (error) => Alert.alert(errorMessage(error, { namespace: "channels" })),
  });
  if (channel.isPending) return <Spinner />;
  const data = channel.data;
  if (!data)
    return (
      <View className="flex-1 bg-bg">
        <EmptyState emoji="📺" title={t("notFound")} body={t("notFoundBody")} />
      </View>
    );
  const entries = timeline.data?.pages.flatMap((page) => page.entries) ?? [];
  const pinned = timeline.data?.pages[0]?.pinned ?? [];
  const rows = [
    ...pinned.map((note) => ({ key: `pin-${note.id}`, note, pinned: true })),
    ...entries.flatMap((entry) =>
      entry.note ? [{ key: entry.note.id, note: entry.note, pinned: false }] : [],
    ),
  ];
  return (
    <View className="flex-1 bg-bg" testID="channel-screen">
      <FlatList
        data={rows}
        keyExtractor={(row) => row.key}
        renderItem={({ item }) => <NoteCard note={item.note} pinned={item.pinned} />}
        onEndReached={() => {
          if (timeline.hasNextPage && !timeline.isFetchingNextPage) void timeline.fetchNextPage();
        }}
        ListHeaderComponent={
          <View className="mb-3 overflow-hidden bg-surface">
            <Banner channel={data} />
            <View className="gap-2 p-4">
              <View className="flex-row items-center gap-2">
                <Dot color={data.color} />
                <Text
                  testID="channel-name"
                  numberOfLines={1}
                  className="flex-1 text-xl font-black text-ink"
                >
                  {data.name}
                </Text>
              </View>
              {data.description !== "" && (
                <Text className="text-sm text-ink-soft">{data.description}</Text>
              )}
              <Text className="text-xs font-bold text-ink-faint">
                {t("followers", { count: Number(data.followerCount) })} ·{" "}
                {t("noteCount", { count: Number(data.noteCount) })} · {t("owner")}: @
                {data.owner?.handle}
              </Text>
              {data.archived && (
                <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
                  {t("archivedNotice")}
                </Text>
              )}
              <View className="flex-row flex-wrap gap-2 pt-1">
                <Button
                  testID="channel-follow"
                  size="sm"
                  variant={data.following ? "secondary" : "lime"}
                  loading={follow.isPending}
                  onPress={() => follow.mutate(!data.following)}
                >
                  {data.following ? t("following") : t("follow")}
                </Button>
                {!data.archived && (
                  <Button
                    testID="channel-post"
                    size="sm"
                    icon={<SquarePen size={16} color="#17122b" />}
                    onPress={() => router.push(composeHref({ channel: channelId }))}
                  >
                    {t("post")}
                  </Button>
                )}
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          timeline.isPending ? (
            <Spinner />
          ) : timeline.error ? (
            <ErrorNote>{errorMessage(timeline.error, { namespace: "channels" })}</ErrorNote>
          ) : (
            <EmptyState emoji="📝" title={t("timelineEmpty")} body={t("timelineEmptyBody")} />
          )
        }
        ListFooterComponent={
          <View className="h-8">{timeline.isFetchingNextPage && <Spinner />}</View>
        }
      />
    </View>
  );
}
