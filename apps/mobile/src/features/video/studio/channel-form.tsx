import { useQuery, useQueryClient } from "@tanstack/react-query";
import { common, errorReason, isNotFound, media, video } from "@tokuly/api";
import { handleInput, handleRule } from "@tokuly/core/profile/rules";
import { videoKeys } from "@tokuly/core/video";
import {
  CHANNEL_LINKS_MAX,
  CHANNEL_NAME_MAX,
  channelDescriptionRule,
  channelNameRule,
  LINK_TITLE_MAX,
  linkTitleRule,
  linkUrlRule,
} from "@tokuly/core/video/rules";
import { router } from "expo-router";
import { Plus, Star, Trash2, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import * as v from "valibot";
import { Button } from "#/components/button";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { useLeaveGuard } from "#/components/leave-guard";
import { EmptyState, LoadFailed, Page, Section, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { type ArtDraft, ArtField } from "#/features/media/art-field";
import { useHandleCheck } from "#/features/session/handle-check";
import type { ProfileFrame } from "#/features/settings/profile-image";
import { mediaUrl } from "#/lib/config";
import { reasonText } from "#/lib/errors";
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

type FieldName = "name" | "handle" | "description";

/** Which field a refusal of the server belongs under (a link's row is not said: those are a toast). */
const FIELD_OF_REASON: Record<string, FieldName> = {
  CHANNEL_NAME_INVALID: "name",
  HANDLE_INVALID: "handle",
  HANDLE_RESERVED: "handle",
  HANDLE_TAKEN: "handle",
  CHANNEL_DESCRIPTION_TOO_LONG: "description",
};

const ART_FRAMES: Record<"icon" | "banner", ProfileFrame> = {
  icon: { aspect: 1, width: 640 },
  banner: { aspect: 4, width: 2048 },
};

const askChannel = (handle: string) => channelClient().checkChannelHandle({ handle });

const draftOf = (channel: video.Channel | undefined): ChannelDraft => ({
  name: channel?.summary?.name ?? "",
  handle: channel?.summary?.handle ?? "",
  description: channel?.description ?? "",
  links: channel?.links.map(({ title, url }) => ({ title, url })) ?? [],
  icon: { uri: mediaUrl(channel?.summary?.icon?.url) },
  banner: { uri: mediaUrl(channel?.banner?.url) },
  trailer: channel?.trailerVideoId || NO_TRAILER,
});

/** The links as they are sent: trimmed, the rows left empty dropped. */
const linksOf = (draft: ChannelDraft) =>
  draft.links
    .map(({ title, url }) => ({ title: title.trim(), url: url.trim() }))
    .filter(({ title, url }) => title || url);

/** What a save sends of an existing channel: only what was changed. */
function changesOf(before: ChannelDraft, after: ChannelDraft) {
  const links = linksOf(after);
  return {
    ...(after.name.trim() !== before.name ? { name: after.name.trim() } : {}),
    ...(after.handle !== before.handle ? { handle: after.handle } : {}),
    ...(after.description.trim() !== before.description.trim()
      ? { description: after.description.trim() }
      : {}),
    ...(after.icon.assetId !== undefined ? { iconAssetId: after.icon.assetId } : {}),
    ...(after.banner.assetId !== undefined ? { bannerAssetId: after.banner.assetId } : {}),
    ...(JSON.stringify(links) !== JSON.stringify(linksOf(before)) ? { links: { links } } : {}),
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
  const [draft, setDraft] = useState(before);
  const [refused, setRefused] = useState<Partial<Record<FieldName, string>>>({});
  const [typingLink, setTypingLink] = useState<number>();
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const free = useHandleCheck(draft.handle, before.handle, askChannel);

  const update = (patch: Partial<ChannelDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setRefused({});
  };
  const updateLink = (index: number, patch: Partial<ChannelDraft["links"][number]>) =>
    update({
      links: draft.links.map((link, at) => (at === index ? { ...link, ...patch } : link)),
    });

  const artWords = (slot: "icon" | "banner") => ({
    label: t(`studio.channel.${slot}`),
    choose: t("studio.channel.chooseImage"),
    change: t("studio.channel.changeImage"),
    remove: t("studio.channel.removeImage"),
  });

  const changes = changesOf(before, draft);
  const dirty = Object.keys(changes).length > 0;
  const uploading = Boolean(draft.icon.uploading || draft.banner.uploading);
  const problems: Record<FieldName, string | undefined> = {
    name: v.is(channelNameRule, draft.name) ? refused.name : "CHANNEL_NAME_INVALID",
    handle: !v.is(handleRule, draft.handle)
      ? "HANDLE_INVALID"
      : free.status === "unavailable"
        ? free.reason || "HANDLE_INVALID"
        : refused.handle,
    description: v.is(channelDescriptionRule, draft.description)
      ? refused.description
      : "CHANNEL_DESCRIPTION_TOO_LONG",
  };
  // What was not touched yet is not called wrong.
  const problem = (field: FieldName) => {
    const reason = problems[field];
    return reason && draft[field] !== before[field]
      ? reasonText(reason, { namespace: "video" })
      : undefined;
  };
  const linksOk = linksOf(draft).every(
    ({ title, url }) => v.is(linkTitleRule, title) && v.is(linkUrlRule, url),
  );
  const ready =
    dirty && !uploading && free.status !== "checking" && !Object.values(problems).some(Boolean);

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

  const save = async () => {
    // The row that is wrong says so, even the one still being typed in.
    if (!linksOk) return setTypingLink(undefined);
    setSaving(true);
    try {
      if (summary) {
        const answer = await asAccount(({ api }) =>
          api.service(video.ChannelService).updateChannel({ channelId: summary.id, ...changes }),
        );
        if (!answer) return;
        toast.success(t("studio.channel.saved"));
      } else {
        const answer = await asAccount(({ api }) =>
          api.service(video.ChannelService).createChannel({
            name: draft.name.trim(),
            handle: draft.handle,
            description: draft.description.trim(),
            iconAssetId: draft.icon.assetId ?? "",
            bannerAssetId: draft.banner.assetId ?? "",
            links: linksOf(draft),
          }),
        );
        if (!answer) return;
        const created = answer.channel;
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
        toast.success(t("studio.channel.created"));
      }
      void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
      setDone(true);
    } catch (error) {
      const reason = errorReason(error) ?? "";
      const field = FIELD_OF_REASON[reason];
      if (field) setRefused({ [field]: reason });
      else alertError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page testID="channel-form">
      {!channel && (
        <Text className="px-1 text-sm leading-5 text-ink-soft">{t("studio.channel.newLead")}</Text>
      )}
      <Section title={t("studio.channel.basics")}>
        <View className="gap-4 p-4">
          <TextField
            testID="channel-name"
            label={t("studio.channel.name")}
            placeholder={t("studio.channel.namePlaceholder")}
            maxLength={CHANNEL_NAME_MAX}
            value={draft.name}
            error={problem("name")}
            onChangeText={(name) => update({ name })}
          />
          <TextField
            testID="channel-handle"
            label={t("studio.channel.handleLabel")}
            hint={t(
              free.status === "available"
                ? "studio.channel.handle.available"
                : "studio.channel.handle.hint",
            )}
            otherHints={[t("studio.channel.handle.available"), t("studio.channel.handle.hint")]}
            placeholder="yuru_games"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            maxLength={24}
            value={draft.handle}
            error={problem("handle")}
            onChangeText={(handle) => update({ handle: handleInput(handle) })}
          />
          <TextField
            testID="channel-description"
            label={t("studio.channel.description")}
            placeholder={t("studio.channel.descriptionPlaceholder")}
            multiline
            value={draft.description}
            error={problem("description")}
            onChangeText={(description) => update({ description })}
          />
        </View>
      </Section>
      <Section title={t("studio.channel.art")} lead={t("studio.channel.artLead")}>
        <View className="gap-4 p-4">
          <ArtField
            slot="icon"
            testID="channel-icon"
            frame={ART_FRAMES.icon}
            words={artWords("icon")}
            namespace="video"
            purpose={media.AssetPurpose.CHANNEL_ICON}
            draft={draft.icon}
            onChange={(icon) => update({ icon })}
          />
          <ArtField
            slot="banner"
            testID="channel-banner"
            frame={ART_FRAMES.banner}
            words={artWords("banner")}
            namespace="video"
            purpose={media.AssetPurpose.CHANNEL_BANNER}
            draft={draft.banner}
            onChange={(banner) => update({ banner })}
          />
        </View>
      </Section>
      <Section title={t("studio.channel.links")} lead={t("studio.channel.linksLead")}>
        <View className="gap-4 p-4">
          {draft.links.map((link, index) => {
            // Not while it is being typed in: a half-written address is not called wrong.
            const wrong =
              typingLink !== index &&
              (link.title.trim() || link.url.trim()) &&
              !(v.is(linkTitleRule, link.title) && v.is(linkUrlRule, link.url));
            const focus = {
              onFocus: () => setTypingLink(index),
              onBlur: () => setTypingLink((current) => (current === index ? undefined : current)),
            };
            return (
              <View key={index} className="flex-row items-start gap-2">
                <View className="min-w-0 flex-1 gap-3">
                  <TextField
                    testID={`channel-link-title-${index}`}
                    label={t("studio.channel.linkTitle")}
                    maxLength={LINK_TITLE_MAX}
                    {...focus}
                    value={link.title}
                    onChangeText={(title) => updateLink(index, { title })}
                  />
                  <TextField
                    testID={`channel-link-url-${index}`}
                    label={t("studio.channel.linkUrl")}
                    placeholder="https://"
                    keyboardType="url"
                    autoCapitalize="none"
                    autoCorrect={false}
                    {...focus}
                    value={link.url}
                    error={
                      wrong
                        ? reasonText("CHANNEL_LINKS_INVALID", { namespace: "video" })
                        : undefined
                    }
                    onChangeText={(url) => updateLink(index, { url })}
                  />
                </View>
                <IconButton
                  testID={`channel-link-remove-${index}`}
                  label={t("studio.channel.removeLink")}
                  icon={<X size={20} color={colors["ink-soft"]} />}
                  onPress={() => update({ links: draft.links.filter((_, at) => at !== index) })}
                />
              </View>
            );
          })}
          {draft.links.length < CHANNEL_LINKS_MAX && (
            <Button
              testID="channel-link-add"
              variant="secondary"
              icon={<Plus size={16} color={colors.ink} />}
              onPress={() => update({ links: [...draft.links, { title: "", url: "" }] })}
            >
              {t("studio.channel.addLink")}
            </Button>
          )}
        </View>
      </Section>
      {channel && summary && (
        <Featured
          channel={channel}
          channelId={summary.id}
          trailer={draft.trailer}
          onChange={(trailer) => update({ trailer })}
        />
      )}
      <Button
        testID="channel-save"
        block
        size="lg"
        loading={saving}
        disabled={!ready}
        onPress={() => void save()}
      >
        {t(channel ? "actions.save" : "studio.channel.create")}
      </Button>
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
      toast.success(t("studio.toast.defaultSet"));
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
      toast.success(t("studio.channel.deleted"));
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
        title={t("studio.channel.confirmDelete", { name: summary.name })}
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
