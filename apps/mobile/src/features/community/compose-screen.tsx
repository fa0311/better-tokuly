import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, community } from "@tokuly/api";
import {
  afterPost,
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
import { BarChart3, ImagePlus, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { showRefusal, useAppForm } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { MessageComposer, useComposerField, usePeopleSuggestions } from "#/components/message";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { Field } from "#/components/text-field";
import { PhotoStrip } from "#/features/media/photo-strip";
import { usePhotoUploads } from "#/features/media/photos";
import { PollEditor } from "#/features/polls";
import { StampImage } from "#/features/stamps/stamp-image";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, boardClient, MAX_IMAGES, NS, useChannels, useCommunity } from "./data";
import { CommunityMissing } from "./parts";
import { SlowModeLine, useSlowMode, useSlowWait } from "./slow-mode";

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
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const found = useCommunity(handle);
  const c = found.data;
  const channels = useChannels(c?.id ?? "", Boolean(c));
  const open = (channels.data ?? []).filter((each) => each.canPost);
  const photos = usePhotoUploads(MAX_IMAGES);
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
      guard.leave(() => {
        router.back();
        if (thread) router.push(`/g/${c.handle}/t/${thread.shortId}`);
      });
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
        const answer = await create.mutateAsync({
          channelId: chosen.id,
          title: value.title.trim(),
          body: value.body.trim(),
          assetIds: photos.assetIds,
          stampId: value.stamp?.id ?? "",
          poll: value.poll && pollInput(value.poll),
          tags: parseTags(value.tags, THREAD_TAGS_MAX),
        });
        if (answer && c) useSlowMode.setState(afterPost(c, chosen, Date.now()));
      } catch (error) {
        if (c) useSlowMode.setState(afterPost(c, chosen, Date.now(), error));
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
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useUnsavedGuard(changed || photos.photos.length > 0);
  const body = useComposerField({
    initial: share,
    completes: { mentions: "handles" },
    onChange: (text) => form.setFieldValue("body", text),
  });
  const people = usePeopleSuggestions(body);
  const chosen = open.find((each) => each.id === channelId) ?? open[0];
  const wait = useSlowWait(chosen?.id);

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
          wrap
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
          <Field label={t("compose.body")}>
            <MessageComposer
              look="box"
              rows={5}
              field={body}
              label={t("compose.body")}
              placeholder={t("compose.bodyPlaceholder")}
              max={THREAD_BODY_LENGTH}
              inputMax={THREAD_BODY_LENGTH}
              suggestions={people}
              adds={[
                {
                  key: "photo",
                  label: t("compose.addImage"),
                  icon: ImagePlus,
                  disabled: photos.full,
                  onPress: photos.pick,
                },
                {
                  key: "poll",
                  label: t("polls:title"),
                  icon: BarChart3,
                  disabled: Boolean(poll),
                  onPress: () => form.setFieldValue("poll", newPoll(THREAD_POLL)),
                },
              ]}
              stamp={{ onPick: (picked) => form.setFieldValue("stamp", picked) }}
              attached={
                (stamp || photos.photos.length > 0) && (
                  <View className="gap-2 px-2">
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
                  </View>
                )
              }
            />
            <field.Errors namespace={NS} />
          </Field>
        )}
      </form.AppField>
      {photos.node}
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
            kind="verbatim"
            namespace={NS}
            testID="compose-tags"
            label={t("compose.tags")}
            hint={t("compose.tagsHint")}
          />
        )}
      </form.AppField>
      {chosen && <SlowModeLine channel={chosen} wait={wait} />}
      <form.AppForm>
        <form.SubmitButton
          testID="compose-post"
          size="lg"
          block
          // The server wants more than a title: text, pictures, a stamp or a poll.
          disabled={
            !(written || photos.photos.length > 0) ||
            photos.busy ||
            Boolean(photos.failed) ||
            wait > 0
          }
        >
          {wait > 0 ? t("slow.button", { count: wait }) : t("compose.post")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
