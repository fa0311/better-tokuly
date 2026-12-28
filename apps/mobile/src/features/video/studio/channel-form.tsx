import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, isNotFound, media, video } from "@tokuly/api";
import type { HandleCheck } from "@tokuly/core/profile/rules";
import { videoKeys } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import {
  CHANNEL_FIELD_OF_REASON,
  CHANNEL_LINKS_MAX,
  CHANNEL_NAME_MAX,
  channelDescriptionRule,
  channelNameRule,
  LINK_TITLE_MAX,
  linkPartProblem,
  linksOf,
} from "@tokuly/core/video/rules";
import { router } from "expo-router";
import { Plus, Star, Trash2, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { showRefusal, useAppForm } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { EmptyState, LoadFailed, Page, Section, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { type ArtDraft, ArtField } from "#/features/media/art-field";
import { HandleField, useHandleValidators } from "#/features/session/handle-field";
import type { ProfileFrame } from "#/features/settings/profile-image";
import { mediaUrl } from "#/lib/config";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { alertError, channelClient } from "../data";
import { asAccount, useStudioChannel } from "./data";

const NO_TRAILER = "none";

/** `/studio/channels/new`: the first step of becoming a creator. */
export function NewChannelScreen() {
  const { t } = useTranslation("video");
  const { query, channels, maxChannels } = useStudioChannel();
  // Stays once it is full because of the channel made here: the form is on its way out.
  const [full, setFull] = useState<boolean>();
  if (full === undefined && query.data) setFull(channels.length >= maxChannels);
  if (full)
    return (
      <Page testID="channel-limit">
        <EmptyState
          emoji="🖐️"
          title={t("studio.channel.limit", { count: maxChannels })}
          body={t("studio.channel.limitBody")}
        />
      </Page>
    );
  return <ChannelForm />;
}

/** `/studio/channels/<id>`: everything about one of the person's channels. */
export function EditChannelScreen({ channelId }: { channelId: string }) {
  const { t } = useTranslation("video");
  const { query, channels } = useStudioChannel();
  // Kept while the form is open: deleting it here takes it out of the list first.
  const [opened, setOpened] = useState<video.Channel>();
  const found = channels.find(
    ({ summary }) => summary?.id === channelId || summary?.handle === channelId,
  );
  if (found && !opened) setOpened(found);
  const channel = found ?? opened;
  if (channel) return <ChannelForm key={channel.summary?.id} channel={channel} />;
  return (
    <Page testID="channel-form">
      {query.isPending ? (
        <Spinner />
      ) : query.error && !isNotFound(query.error) ? (
        <LoadFailed
          testID="channel-form-failed"
          error={query.error}
          retry={() => void query.refetch()}
          namespace="video"
        />
      ) : (
        <EmptyState emoji="📡" title={t("channel.notFound")} />
      )}
    </Page>
  );
}

interface ChannelDraft {
  name: string;
  handle: string;
  description: string;
  links: { title: string; url: string }[];
  icon: ArtDraft;
  banner: ArtDraft;
  trailer: string;
}

const ART_FRAMES: Record<"icon" | "banner", ProfileFrame> = {
  icon: { aspect: 1, width: 640 },
  banner: { aspect: 4, width: 2048 },
};

/** Whether a channel may take the handle (channels have a namespace of their own): the reason it may not. */
const channelHandle: HandleCheck = async (handle, signal) => {
  const result = await channelClient().checkChannelHandle({ handle }, { signal });
  return result.available ? undefined : result.reason || "HANDLE_INVALID";
};

const draftOf = (channel: video.Channel | undefined): ChannelDraft => ({
  name: channel?.summary?.name ?? "",
  handle: channel?.summary?.handle ?? "",
  description: channel?.description ?? "",
  links: channel?.links.map(({ title, url }) => ({ title, url })) ?? [],
  icon: { uri: mediaUrl(channel?.summary?.icon?.url) },
  banner: { uri: mediaUrl(channel?.banner?.url) },
  trailer: channel?.trailerVideoId || NO_TRAILER,
});

/** What a save sends of an existing channel: only what was changed. */
function changesOf(before: ChannelDraft, after: ChannelDraft) {
  const links = linksOf(after.links);
  return {
    ...(after.name.trim() !== before.name ? { name: after.name.trim() } : {}),
    ...(after.handle !== before.handle ? { handle: after.handle } : {}),
    ...(after.description.trim() !== before.description.trim()
      ? { description: after.description.trim() }
      : {}),
    ...(after.icon.assetId !== undefined ? { iconAssetId: after.icon.assetId } : {}),
    ...(after.banner.assetId !== undefined ? { bannerAssetId: after.banner.assetId } : {}),
    ...(JSON.stringify(links) !== JSON.stringify(linksOf(before.links))
      ? { links: { links } }
      : {}),
    ...(after.trailer !== before.trailer
      ? { trailerVideoId: after.trailer === NO_TRAILER ? "" : after.trailer }
      : {}),
  };
}

function ChannelForm({ channel }: { channel?: video.Channel }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { select } = useStudioChannel();
  const summary = channel?.summary;
  const [before] = useState(() => draftOf(channel));
  const [done, setDone] = useState(false);
  const handle = useHandleValidators(before.handle, channelHandle);

  const save = useMutation({
    mutationFn: (draft: ChannelDraft) =>
      asAccount(async ({ api }) => {
        const service = api.service(video.ChannelService);
        if (summary)
          return service.updateChannel({ channelId: summary.id, ...changesOf(before, draft) });
        return service.createChannel({
          name: draft.name.trim(),
          handle: draft.handle,
          description: draft.description.trim(),
          iconAssetId: draft.icon.assetId ?? "",
          bannerAssetId: draft.banner.assetId ?? "",
          links: linksOf(draft.links),
        });
      }),
    onSuccess: (answer) => {
      if (!answer) return;
      const created = summary ? undefined : answer.channel;
      const id = created?.summary?.id;
      // The screen this one was opened from (a video or short to post) has its channel at once.
      if (created && id) {
        select(id);
        queryClient.setQueryData<video.ListMyChannelsResponse>(videoKeys.myChannels, (cached) =>
          cached && !cached.channels.some((entry) => entry.summary?.id === id)
            ? { ...cached, channels: [...cached.channels, created] }
            : cached,
        );
      }
      say(VIDEO_ANSWERS, summary ? "studio.channel.saved" : "studio.channel.created");
      void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
      setDone(true);
    },
  });
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, CHANNEL_FIELD_OF_REASON, "video");
      }
    },
  });
  const [dirty, uploading] = useStore(form.store, ({ values }) => [
    Object.keys(changesOf(before, values)).length > 0,
    Boolean(values.icon.uploading || values.banner.uploading),
  ]);
  const art = (slot: "icon" | "banner") => ({
    slot,
    testID: `channel-${slot}`,
    frame: ART_FRAMES[slot],
    words: {
      label: t(`studio.channel.${slot}`),
      choose: t("studio.channel.chooseImage"),
      change: t("studio.channel.changeImage"),
      remove: t("studio.channel.removeImage"),
    },
    namespace: "video",
  });

  useLeaveGuard(
    (dirty || uploading) && !done,
    (leave) =>
      void confirm({
        title: t("common:unsaved.title"),
        confirmLabel: t("common:unsaved.leave"),
        cancelLabel: t("common:unsaved.keep"),
        danger: true,
        onConfirm: leave,
      }),
  );
  // Left in an effect: the guard above has to be off by then.
  useEffect(() => {
    if (!done) return;
    if (router.canGoBack()) router.back();
    else router.replace("/studio");
  }, [done]);

  return (
    <Page testID="channel-form">
      {!channel && (
        <Text className="px-1 text-sm leading-5 text-ink-soft">{t("studio.channel.newLead")}</Text>
      )}
      <Section title={t("studio.channel.basics")}>
        <View className="gap-4 p-4">
          <form.AppField name="name" validators={{ onChange: channelNameRule }}>
            {(field) => (
              <field.TextField
                live
                namespace="video"
                testID="channel-name"
                label={t("studio.channel.name")}
                placeholder={t("studio.channel.namePlaceholder")}
                maxLength={CHANNEL_NAME_MAX}
              />
            )}
          </form.AppField>
          <form.AppField name="handle" validators={handle.validators}>
            {() => (
              <HandleField
                namespace="video"
                testID="channel-handle"
                label={t("studio.channel.handleLabel")}
                hint={t("studio.channel.handle.hint")}
                availableHint={t("studio.channel.handle.available")}
                available={handle.available}
                placeholder="yuru_games"
                autoComplete="off"
              />
            )}
          </form.AppField>
          <form.AppField name="description" validators={{ onChange: channelDescriptionRule }}>
            {(field) => (
              <field.TextField
                live
                namespace="video"
                testID="channel-description"
                label={t("studio.channel.description")}
                placeholder={t("studio.channel.descriptionPlaceholder")}
                multiline
              />
            )}
          </form.AppField>
        </View>
      </Section>
      <Section title={t("studio.channel.art")} lead={t("studio.channel.artLead")}>
        <View className="gap-4 p-4">
          <form.AppField name="icon">
            {(field) => (
              <field.Control>
                {(icon: ArtDraft, change) => (
                  <ArtField
                    {...art("icon")}
                    purpose={media.AssetPurpose.CHANNEL_ICON}
                    draft={icon}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="banner">
            {(field) => (
              <field.Control>
                {(banner: ArtDraft, change) => (
                  <ArtField
                    {...art("banner")}
                    purpose={media.AssetPurpose.CHANNEL_BANNER}
                    draft={banner}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        </View>
      </Section>
      <Section title={t("studio.channel.links")} lead={t("studio.channel.linksLead")}>
        <form.AppField name="links" mode="array">
          {(links) => (
            <View className="gap-4 p-4">
              {links.state.value.map((_, index) => (
                <View key={index} className="flex-row items-start gap-2">
                  <View className="min-w-0 flex-1 gap-3">
                    <form.AppField
                      name={`links[${index}].title`}
                      validators={{
                        onChangeListenTo: [`links[${index}].url`],
                        onChange: ({ fieldApi }) =>
                          linkPartProblem("title", fieldApi.form.getFieldValue(`links[${index}]`)),
                      }}
                    >
                      {(field) => (
                        <field.TextField
                          namespace="video"
                          testID={`channel-link-title-${index}`}
                          label={t("studio.channel.linkTitle")}
                          maxLength={LINK_TITLE_MAX}
                        />
                      )}
                    </form.AppField>
                    <form.AppField
                      name={`links[${index}].url`}
                      validators={{
                        onChangeListenTo: [`links[${index}].title`],
                        onChange: ({ fieldApi }) =>
                          linkPartProblem("url", fieldApi.form.getFieldValue(`links[${index}]`)),
                      }}
                    >
                      {(field) => (
                        <field.TextField
                          namespace="video"
                          testID={`channel-link-url-${index}`}
                          label={t("studio.channel.linkUrl")}
                          placeholder="https://"
                          keyboardType="url"
                          autoCapitalize="none"
                          autoCorrect={false}
                        />
                      )}
                    </form.AppField>
                  </View>
                  <IconButton
                    testID={`channel-link-remove-${index}`}
                    label={t("studio.channel.removeLink")}
                    icon={<X size={20} color={colors["ink-soft"]} />}
                    onPress={() => links.removeValue(index)}
                  />
                </View>
              ))}
              {links.state.value.length < CHANNEL_LINKS_MAX && (
                <Button
                  testID="channel-link-add"
                  variant="secondary"
                  icon={<Plus size={16} color={colors.ink} />}
                  onPress={() => links.pushValue({ title: "", url: "" })}
                >
                  {t("studio.channel.addLink")}
                </Button>
              )}
            </View>
          )}
        </form.AppField>
      </Section>
      {channel && summary && (
        <form.AppField name="trailer">
          {(field) => (
            <field.Control>
              {(trailer: string, change) => (
                <Featured
                  channel={channel}
                  channelId={summary.id}
                  trailer={trailer}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      )}
      <form.AppForm>
        <form.SubmitButton
          testID="channel-save"
          block
          size="lg"
          // A picture still on its way up would be left out of what is saved.
          disabled={Boolean(channel && !dirty) || uploading}
        >
          {t(channel ? "actions.save" : "studio.channel.create")}
        </form.SubmitButton>
      </form.AppForm>
      {summary && <DeleteChannel summary={summary} onDeleted={() => setDone(true)} />}
    </Page>
  );
}

/** The video at the top of the page, and making this the channel posts go to by default. */
function Featured({
  channel,
  channelId,
  trailer,
  onChange,
}: {
  channel: video.Channel;
  channelId: string;
  trailer: string;
  onChange(trailer: string): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [setting, setSetting] = useState(false);
  const videos = useQuery({
    queryKey: [...videoKeys.everyChannelVideos, "featured", channelId],
    queryFn: async () =>
      (await channelClient().listChannelVideos({ channelId, page: { limit: 50 } })).videos.filter(
        ({ visibility }) => visibility === common.Visibility.PUBLIC,
      ),
  });
  const options = [
    { value: NO_TRAILER, label: t("studio.channel.noTrailer") },
    ...(videos.data ?? []).map(({ shortId, title }) => ({ value: shortId, label: title })),
  ];
  // One set earlier stays selectable even when it is not among the newest fifty.
  if (!options.some(({ value }) => value === trailer))
    options.push({ value: trailer, label: trailer });
  const makeDefault = async () => {
    setSetting(true);
    try {
      const answer = await asAccount(({ api }) =>
        api.service(video.ChannelService).setDefaultChannel({ channelId }),
      );
      if (!answer) return;
      await queryClient.invalidateQueries({ queryKey: videoKeys.myChannels });
      say(VIDEO_ANSWERS, "studio.toast.defaultSet");
    } catch (error) {
      alertError(error);
    } finally {
      setSetting(false);
    }
  };
  return (
    <Section title={t("studio.channel.featured")} lead={t("studio.channel.featuredLead")}>
      <SelectField
        testID="channel-trailer"
        label={t("studio.channel.trailer")}
        value={trailer}
        options={options}
        onChange={onChange}
      />
      {!channel.viewer?.isDefault && (
        <View className="gap-3 p-4">
          <Text className="text-sm leading-5 text-ink-soft">{t("studio.channel.defaultLead")}</Text>
          <Button
            testID="channel-make-default"
            variant="secondary"
            icon={<Star size={16} color={colors.ink} />}
            loading={setting}
            onPress={() => void makeDefault()}
          >
            {t("studio.channel.makeDefault")}
          </Button>
        </View>
      )}
    </Section>
  );
}

/** Deleting a channel takes its videos with it: the handle has to be typed to go through with it. */
function DeleteChannel({
  summary,
  onDeleted,
}: {
  summary: common.ChannelSummary;
  onDeleted(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const remove = async () => {
    setDeleting(true);
    try {
      const answer = await asAccount(({ api }) =>
        api.service(video.ChannelService).deleteChannel({ channelId: summary.id }),
      );
      if (!answer) return;
      setOpen(false);
      queryClient.setQueryData<video.ListMyChannelsResponse>(
        videoKeys.myChannels,
        (cached) =>
          cached && {
            ...cached,
            channels: cached.channels.filter((entry) => entry.summary?.id !== summary.id),
          },
      );
      // All but what was about the channel itself, still on the screens below: it is not there to read.
      void queryClient.invalidateQueries({
        queryKey: videoKeys.all,
        predicate: ({ queryKey }) =>
          !queryKey.includes(summary.id) && !queryKey.includes(summary.handle),
      });
      say(VIDEO_ANSWERS, "studio.channel.deleted");
      onDeleted();
    } catch (error) {
      alertError(error);
    } finally {
      setDeleting(false);
    }
  };
  return (
    <View className="gap-3 rounded-card border-2 border-dashed border-danger p-4">
      <Text accessibilityRole="header" className="font-black text-danger">
        {t("studio.channel.dangerTitle")}
      </Text>
      <Text className="text-sm leading-5 text-ink-soft">{t("studio.channel.dangerLead")}</Text>
      <Button
        testID="channel-delete"
        variant="danger"
        icon={<Trash2 size={16} color="#ffffff" />}
        onPress={() => {
          setTyped("");
          setOpen(true);
        }}
      >
        {t("studio.channel.delete")}
      </Button>
      <ConfirmDialog
        testID="channel-delete-confirm"
        open={open}
        onOpenChange={setOpen}
        title={t("studio.channel.confirmDelete", { name: nameOf({ channel: summary }) })}
        description={t("studio.channel.confirmDeleteBody")}
        confirmLabel={t("studio.channel.delete")}
        danger
        loading={deleting}
        confirmDisabled={typed.trim().replace(/^@/, "").toLowerCase() !== summary.handle}
        onConfirm={() => void remove()}
      >
        <TextField
          testID="channel-delete-handle"
          label={t("studio.channel.typeHandle", { handle: summary.handle })}
          placeholder={summary.handle}
          autoCapitalize="none"
          autoCorrect={false}
          value={typed}
          onChangeText={setTyped}
        />
      </ConfirmDialog>
    </View>
  );
}
