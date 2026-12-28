import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, community } from "@tokuly/api";
import {
  communityKeys,
  parseTags,
  pollInput,
  THREAD_BODY_LENGTH,
  THREAD_TAGS_MAX,
  THREAD_TITLE_LENGTH,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import {
  communityTitleRule,
  NEW_THREAD_FIELD_OF_REASON,
  threadBodyRule,
  threadPollRule,
  threadTagsRule,
} from "@tokuly/core/community/rules";
import { newPoll, type PollDraft, THREAD_POLL } from "@tokuly/core/polls";
import { router } from "expo-router";
import { BarChart3, ImagePlus, Sticker, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { showRefusal, useAppForm } from "#/components/form";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { Field } from "#/components/text-field";
import { PhotoStrip } from "#/features/media/photo-strip";
import { usePhotoUploads } from "#/features/media/photos";
import { PollEditor } from "#/features/polls";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, boardClient, MAX_IMAGES, NS, useChannels, useCommunity } from "./data";
import { CommunityMissing } from "./parts";

/**
 * `/g/<handle>/new`: starting a thread in one of the channels the caller
 * may post in (`?channel=` picks it): a title and at least one of text,
 * pictures, a stamp or a poll; tags.
 */
export function ComposeThreadScreen({
  handle,
  channel,
  share,
}: {
  handle: string;
  channel?: string;
  /** A link being shared into the thread: its text starts with it. */
  share?: string;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const found = useCommunity(handle);
  const c = found.data;
  const channels = useChannels(c?.id ?? "", Boolean(c));
  const open = (channels.data ?? []).filter((each) => each.canPost);
  const [pickingStamp, setPickingStamp] = useState(false);
  const photos = usePhotoUploads(MAX_IMAGES);
  const { colors } = useTheme();
  const create = useMutation({
    mutationFn: (asked: Parameters<ReturnType<typeof boardClient>["createThread"]>[0]) =>
      asAccount(() => boardClient().createThread(asked)),
    onSuccess: (answer) => {
      if (!answer || !c) return;
      const { thread } = answer;
      void queryClient.invalidateQueries({ queryKey: communityKeys.threadLists(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
      say(
        COMMUNITY_ANSWERS,
        thread?.state === community.PostState.HIDDEN ? "compose.held" : "compose.posted",
      );
      router.back();
      if (thread) router.push(`/g/${c.handle}/t/${thread.shortId}`);
    },
  });
  const form = useAppForm({
    defaultValues: {
      channelId: channel ?? "",
      title: "",
      body: share ?? "",
      tags: "",
      stamp: undefined as common.StampRef | undefined,
      poll: undefined as PollDraft | undefined,
    },
    onSubmit: async ({ value, formApi }) => {
      if (!chosen) return;
      try {
        await create.mutateAsync({
          channelId: chosen.id,
          title: value.title.trim(),
          body: value.body.trim(),
          assetIds: photos.assetIds,
          stampId: value.stamp?.id ?? "",
          poll: value.poll && pollInput(value.poll),
          tags: parseTags(value.tags, THREAD_TAGS_MAX),
        });
      } catch (error) {
        showRefusal(formApi, error, NEW_THREAD_FIELD_OF_REASON, NS);
      }
    },
  });
  const [channelId, stamp, poll, written] = useStore(form.store, ({ values }) => [
    values.channelId,
    values.stamp,
    values.poll,
    Boolean(values.body.trim() || values.stamp || values.poll),
  ]);
  const chosen = open.find((each) => each.id === channelId) ?? open[0];

  if (!c) return <CommunityMissing query={found} />;
  if (notRead(channels)) return <NotRead query={channels} namespace={NS} />;
  if (open.length === 0)
    return (
      <View className="flex-1 bg-bg">
        <EmptyState emoji="🙊" title={t("compose.noChannel")} />
      </View>
    );
  return (
    <Page testID="thread-compose">
      <Field label={t("compose.channel")}>
        <ChoiceChips
          testID="compose-channel"
          label={t("compose.channel")}
          options={open.map((each) => ({
            value: each.id,
            label: `${each.emoji ? `${each.emoji} ` : ""}${each.name}`,
          }))}
          value={chosen?.id}
          onChange={(id) => form.setFieldValue("channelId", id)}
        />
        {chosen?.anonymous && (
          <Text className="rounded-control bg-surface-2 px-3 py-2 text-xs leading-5 text-ink-soft">
            {`🎭 ${t("anonymous.body")}`}
          </Text>
        )}
      </Field>
      <form.AppField name="title" validators={{ onChange: communityTitleRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="compose-title"
            label={t("compose.title")}
            placeholder={t("compose.titlePlaceholder")}
            maxLength={THREAD_TITLE_LENGTH}
          />
        )}
      </form.AppField>
      <form.AppField name="body" validators={{ onChange: threadBodyRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="compose-body"
            label={t("compose.body")}
            multiline
            maxLength={THREAD_BODY_LENGTH}
            placeholder={t("compose.bodyPlaceholder")}
            style={{ minHeight: 160 }}
          />
        )}
      </form.AppField>
      <View className="flex-row items-center gap-1">
        <Pressable
          testID="compose-add-photo"
          accessibilityRole="button"
          accessibilityLabel={t("compose.addImage")}
          disabled={photos.full}
          onPress={photos.pick}
          className={`rounded-full p-2.5 ${photos.full ? "opacity-40" : ""}`}
        >
          <ImagePlus color={colors.brand} size={22} />
        </Pressable>
        {photos.node}
        <Pressable
          testID="compose-add-stamp"
          accessibilityRole="button"
          accessibilityLabel={t("compose.stamp")}
          onPress={() => setPickingStamp(true)}
          className="rounded-full p-2.5"
        >
          <Sticker color={colors.brand} size={22} />
        </Pressable>
        <Pressable
          testID="compose-add-poll"
          accessibilityRole="button"
          accessibilityLabel={t(poll ? "polls:remove" : "polls:add")}
          accessibilityState={{ selected: Boolean(poll) }}
          onPress={() => form.setFieldValue("poll", poll ? undefined : newPoll(THREAD_POLL))}
          className={`rounded-full p-2.5 ${poll ? "bg-brand-soft" : ""}`}
        >
          <BarChart3 color={colors.brand} size={22} />
        </Pressable>
      </View>
      <PhotoStrip photos={photos.photos} onRemove={photos.remove} everyone="fixed" />
      {stamp && (
        <View className="self-start">
          <StampImage stamp={stamp} size={112} />
          <Pressable
            testID="compose-remove-stamp"
            accessibilityRole="button"
            accessibilityLabel={t("compose.removeStamp")}
            onPress={() => form.setFieldValue("stamp", undefined)}
            className="absolute -top-1 -right-2 rounded-full bg-ink p-1"
          >
            <X color={colors.surface} size={14} />
          </Pressable>
        </View>
      )}
      <form.AppField name="poll" validators={{ onChange: threadPollRule }}>
        {(field) =>
          poll && (
            <PollEditor
              place={THREAD_POLL}
              poll={poll}
              onChange={field.handleChange}
              onRemove={() => field.handleChange(undefined)}
              note={<field.Errors namespace={NS} />}
            />
          )
        }
      </form.AppField>
      <form.AppField name="tags" validators={{ onChange: threadTagsRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="compose-tags"
            label={t("compose.tags")}
            hint={t("compose.tagsHint")}
            autoCapitalize="none"
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton
          testID="compose-post"
          size="lg"
          block
          // The server wants more than a title: text, pictures, a stamp or a poll.
          disabled={!(written || photos.photos.length > 0) || photos.busy || Boolean(photos.failed)}
        >
          {t("compose.post")}
        </form.SubmitButton>
      </form.AppForm>
      <StampPicker
        visible={pickingStamp}
        onPick={(picked) => {
          form.setFieldValue("stamp", picked);
          setPickingStamp(false);
        }}
        onClose={() => setPickingStamp(false)}
      />
    </Page>
  );
}
