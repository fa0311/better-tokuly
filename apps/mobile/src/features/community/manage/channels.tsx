import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  CHANNEL_DESCRIPTION_LENGTH,
  CHANNEL_NAME_LENGTH,
  channelChanges,
  communityKeys,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import {
  CHANNEL_FIELD_OF_REASON,
  channelDescriptionRule,
  channelNameRule,
} from "@tokuly/core/community/rules";
import { Pencil, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { refuseFields, SentFields, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { NewButton } from "#/components/new-button";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Row, Skeleton } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Sortable, SortableGrip } from "#/components/sortable";
import { FieldRow, FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS, useChannels } from "../data";
import { useStaffWrite } from "./write";

const { MODERATORS, EVERYONE } = community.PostingPolicy;

/** The channels of a community: add, edit, put in order, delete. */
export function ChannelsSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const key = communityKeys.channels(c.id);
  const channels = useChannels(c.id);
  const [editing, setEditing] = useState<community.Channel | "new">();

  const reorder = useStaffWrite(
    `channels-${c.id}`,
    (account, channelIds: string[]) =>
      account.api
        .service(community.CommunityBoardService)
        .reorderChannels({ communityId: c.id, channelIds }),
    ({ channels: next }) => queryClient.setQueryData(key, next),
    {
      failed: (error) => {
        toast.error(errorMessage(error, { namespace: NS }));
        // Back to the order the server has.
        void queryClient.invalidateQueries({ queryKey: key });
      },
    },
  );
  const remove = useStaffWrite(
    `channels-${c.id}`,
    (account, channelId: string) =>
      account.api.service(community.CommunityBoardService).deleteChannel({ channelId }),
    () => {
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: communityKeys.threadLists(c.id) });
      say(COMMUNITY_ANSWERS, "manage.channels.deleted");
    },
    { once: true },
  );

  if (notRead(channels))
    return (
      <NotRead
        query={channels}
        loading={<Skeleton className="h-40 w-full" />}
        testID="channels-error"
        namespace={NS}
      />
    );
  const list = channels.data ?? [];
  return (
    <>
      <NewButton testID="channel-add" onPress={() => setEditing("new")}>
        {t("manage.channels.add")}
      </NewButton>
      <Sortable<community.Channel>
        testID="channels-list"
        items={list}
        getKey={(channel) => channel.id}
        grab="handle"
        disabled={reorder.isPending || remove.isPending}
        onReorder={(ordered) => {
          // The new order shows at once.
          queryClient.setQueryData(key, ordered);
          reorder.write(ordered.map((channel) => channel.id));
        }}
      >
        {(channel) => (
          <View className="flex-row items-center rounded-card bg-surface pl-2">
            <SortableGrip label={t("manage.channels.move", { name: channel.name })} />
            <View className="min-w-0 flex-1">
              <Row
                title={`${channel.emoji} ${channel.name}`.trim()}
                below={
                  <View className="flex-row flex-wrap gap-1.5">
                    <Chip>{t("manage.channels.threads", { count: channel.threadCount })}</Chip>
                    {channel.anonymous && <Chip>{t("anonymous.chip")}</Chip>}
                    {channel.posting === MODERATORS && <Chip>{t("channel.readOnly")}</Chip>}
                  </View>
                }
              >
                <IconButton
                  testID={`channel-edit-${channel.id}`}
                  label={t("manage.channels.edit", { name: channel.name })}
                  icon={<Pencil size={18} color={colors.ink} />}
                  onPress={() => setEditing(channel)}
                />
                <IconButton
                  testID={`channel-delete-${channel.id}`}
                  label={t("manage.channels.delete", { name: channel.name })}
                  icon={<Trash2 size={18} color={colors.danger} />}
                  // A community keeps at least one.
                  disabled={list.length <= 1 || remove.isPending}
                  onPress={() =>
                    remove.ask(
                      {
                        title: t("manage.channels.deleteTitle", { name: channel.name }),
                        description: t("manage.channels.deleteBody"),
                        confirmLabel: t("delete"),
                        danger: true,
                      },
                      channel.id,
                    )
                  }
                />
              </Row>
            </View>
          </View>
        )}
      </Sortable>
      {editing && (
        <ChannelSheet
          communityId={c.id}
          channel={editing === "new" ? undefined : editing}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  );
}

function ChannelSheet({
  communityId,
  channel,
  onClose,
}: {
  communityId: string;
  /** The channel to change; a new one when absent. */
  channel?: community.Channel;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [error, setError] = useState<string>();
  const [picking, setPicking] = useState(false);
  // Anonymous mode is fixed once a channel has threads.
  const modeLocked = Boolean(channel && channel.threadCount > 0);

  const save = useStaffWrite(
    `channel-form-${communityId}`,
    async (account, fields: Parameters<typeof channelChanges>[1]): Promise<true> => {
      const boards = account.api.service(community.CommunityBoardService);
      if (channel)
        await boards.updateChannel({ channelId: channel.id, ...channelChanges(channel, fields) });
      else await boards.createChannel({ communityId, ...fields });
      return true;
    },
    () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.channels(communityId) });
      say(COMMUNITY_ANSWERS, channel ? "saved" : "manage.channels.added");
      onClose();
    },
  );
  const form = useAppForm({
    defaultValues: {
      name: channel?.name ?? "",
      description: channel?.description ?? "",
      emoji: channel?.emoji ?? "💬",
      staffOnly: channel?.posting === MODERATORS,
      anonymous: channel?.anonymous ?? false,
    },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        await save.send({
          name: value.name.trim(),
          description: value.description.trim(),
          emoji: value.emoji,
          posting: value.staffOnly ? MODERATORS : EVERYONE,
          anonymous: value.anonymous,
        });
      } catch (e) {
        setError(refuseFields(formApi, e, CHANNEL_FIELD_OF_REASON, NS));
      }
    },
  });
  const { emoji, staffOnly, anonymous } = useStore(form.store, (state) => state.values);
  return (
    <Sheet visible onClose={onClose} dismissible={!save.isPending} testID="channel-sheet">
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <Heading level={3} centered>
          {t(channel ? "manage.channels.editTitle" : "manage.channels.add")}
        </Heading>
        <SentFields sending={save.isPending}>
          <FieldRow>
            <Pressable
              testID="channel-emoji"
              accessibilityRole="button"
              accessibilityLabel={t("manage.channels.emoji")}
              onPress={() => setPicking(true)}
              className="size-12 items-center justify-center rounded-control border-2 border-line bg-surface"
            >
              <Text className="text-2xl">{emoji || "＋"}</Text>
            </Pressable>
            <View className="flex-1">
              <form.AppField name="name" validators={{ onChange: channelNameRule }}>
                {(field) => (
                  <field.TextField
                    namespace={NS}
                    testID="channel-form-name"
                    label={t("manage.channels.name")}
                    maxLength={CHANNEL_NAME_LENGTH}
                  />
                )}
              </form.AppField>
            </View>
          </FieldRow>
          <form.AppField name="description" validators={{ onChange: channelDescriptionRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="channel-form-description"
                label={t("manage.channels.description")}
                maxLength={CHANNEL_DESCRIPTION_LENGTH}
              />
            )}
          </form.AppField>
          <View className="overflow-hidden rounded-card bg-surface-2">
            <SwitchRow
              testID="channel-staff-only"
              label={t("manage.channels.staffOnly")}
              hint={t("manage.channels.staffOnlyHint")}
              value={staffOnly}
              onChange={(next) => form.setFieldValue("staffOnly", next)}
            />
            <SwitchRow
              testID="channel-anonymous"
              label={t("manage.channels.anonymous")}
              hint={t(
                modeLocked ? "manage.channels.anonymousLocked" : "manage.channels.anonymousHint",
              )}
              value={anonymous}
              disabled={modeLocked}
              onChange={(next) => form.setFieldValue("anonymous", next)}
            />
          </View>
          {anonymous && <Notice>{t("anonymous.staffNote")}</Notice>}
        </SentFields>
        <FormError testID="channel-form-error">{error}</FormError>
        <form.AppForm>
          <form.SubmitButton testID="channel-form-save" block>
            {t(channel ? "save" : "manage.channels.addAction")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
      <EmojiPicker
        visible={picking}
        custom={false}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          form.setFieldValue("emoji", picked);
          setPicking(false);
        }}
      />
    </Sheet>
  );
}
