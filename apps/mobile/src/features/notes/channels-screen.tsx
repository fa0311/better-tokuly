import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notes } from "@tokuly/api";
import {
  CHANNEL_COLORS,
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_NAME_MAX,
  type ChannelTab,
  channelQueries,
  refreshChannel,
  storeChannel,
} from "@tokuly/core/notes";
import {
  channelDescriptionRule,
  channelNameRule,
  NAMED_FIELD_OF_REASON,
} from "@tokuly/core/notes/rules";
import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { ColorSwatches } from "#/components/color-swatches";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { useHandleOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { RelationButton } from "#/components/relation-button";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useCreateSubject } from "#/features/create/store";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage, notThere } from "#/lib/errors";
import { usePullRefresh } from "#/lib/pull-refresh";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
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
      <ScrollView
        testID="channels"
        contentContainerClassName="gap-3 px-4 pt-4 pb-12"
        keyboardShouldPersistTaps="handled"
      >
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("lead")}</Text>
        <View className="flex-row items-center gap-2">
          <View className="flex-1">
            <TextInput
              testID="channels-search"
              accessibilityLabel={t("search")}
              placeholder={t("search")}
              placeholderTextColor={colors["ink-faint"]}
              value={typed}
              onChangeText={setTyped}
              className="h-11 rounded-full border-2 border-line bg-surface px-4 text-base text-ink"
            />
          </View>
          {signedIn && (
            <Button
              testID="channels-create"
              size="sm"
              icon={<Plus size={16} color={colors["on-brand"]} />}
              onPress={() => router.push("/notes/new-channel")}
            >
              {t("create")}
            </Button>
          )}
        </View>
        {tabs.length > 1 && (
          <View className="flex-row gap-2">
            {tabs.map((value) => {
              const on = value === tab;
              return (
                <Pressable
                  key={value}
                  testID={`channels-tab-${value}`}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => setTab(value)}
                  className={`h-9 justify-center rounded-full px-4 ${on ? "bg-ink" : "bg-surface"}`}
                  style={on ? sticker(colors, "sm") : undefined}
                >
                  <Text className={`font-bold ${on ? "text-surface" : "text-ink"}`}>
                    {t(`tabs.${value}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
        {list.isPending ? (
          <Spinner />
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
 * `/notes/channels/<id>`: a channel — its name, colour, description and
 * counts, following it, posting into it — and its notes, the pinned ones
 * first. Its settings and moderation stay on the web.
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
      toast(t(following ? "followed" : "unfollowed"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });
  useCreateSubject(() =>
    signedIn && channel.data && !channel.data.archived ? { note: { channel: channelId } } : {},
  );
  if (channel.isPending) return <Spinner />;
  const data = channel.data;
  // A read that failed is not "not found": it says so and can be tried again.
  if (channel.isLoadingError && !notThere(channel.error))
    return <LoadFailed error={channel.error} retry={() => void channel.refetch()} />;
  if (notThere(channel.error) || !data)
    return <EmptyState emoji="📺" title={t("notFound")} body={t("notFoundBody")} />;
  const pages = timeline.data?.pages ?? [];
  const pinned = pages[0]?.pinned ?? [];
  const list = [
    ...pinned,
    ...pages.flatMap((page) => page.entries.flatMap((entry) => (entry.note ? [entry.note] : []))),
  ].filter((note, index, all) => all.findIndex((other) => other.id === note.id) === index);
  return (
    <View className="flex-1 bg-bg" testID="channel-screen">
      <NoteList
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

/** `/notes/new-channel`: a channel's name, description and colour; it opens once made. */
export function NewChannelScreen() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { name: "", description: "", color: "" },
    onSubmit: async ({ value, formApi }) => {
      const client = channelClient();
      try {
        const channel = await asAccount(
          async () =>
            (
              await client.createChannel({
                name: value.name.trim(),
                description: value.description.trim(),
                color: value.color,
                bannerAssetId: "",
              })
            ).channel!,
        );
        if (!channel) return;
        storeChannel(queryClient, channel);
        router.replace(`/notes/channels/${channel.id}`);
      } catch (error) {
        showRefusal(formApi, error, NAMED_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <Page testID="new-channel">
      <SentFields sending={submitting}>
        <form.AppField name="name" validators={{ onChange: channelNameRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="channel-name"
              label={t("form.name")}
              placeholder={t("form.namePlaceholder")}
              maxLength={CHANNEL_NAME_MAX}
              autoFocus
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: channelDescriptionRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="channel-description"
              label={t("form.description")}
              placeholder={t("form.descriptionPlaceholder")}
              maxLength={CHANNEL_DESCRIPTION_MAX}
              multiline
            />
          )}
        </form.AppField>
        <form.AppField name="color">
          {(field) => (
            <field.Field label={t("form.color")}>
              {(color: string, change) => (
                <ColorSwatches
                  testID="channel-color"
                  colors={CHANNEL_COLORS}
                  value={color}
                  onChange={change}
                  label={(value) => t("form.colorLabel", { color: value })}
                  defaultLabel={t("form.colorDefault")}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
      </SentFields>
      <form.AppForm>
        <form.SubmitButton testID="channel-create" block size="lg">
          {t("form.create")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
