import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  CHANNEL_DESCRIPTION_LENGTH,
  CHANNEL_NAME_LENGTH,
  communityKeys,
} from "@tokuly/core/community";
import { Pencil, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { LoadFailed, Skeleton } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { Sortable, SortableGrip } from "#/components/sortable";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { NS, useChannels } from "../data";
import { Notice } from "../parts";
import { SheetError } from "./sheets";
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
      toast(t("manage.channels.deleted"));
    },
  );

  if (channels.isPending) return <Skeleton className="h-40 w-full" />;
  if (channels.isLoadingError)
    return (
      <LoadFailed
        testID="channels-error"
        error={channels.error}
        namespace={NS}
        retry={() => void channels.refetch()}
      />
    );
  const list = channels.data ?? [];
  return (
    <>
      <View className="self-start">
        <Button
          testID="channel-add"
          icon={<Plus size={18} color={colors["on-brand"]} />}
          onPress={() => setEditing("new")}
        >
          {t("manage.channels.add")}
        </Button>
      </View>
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
          <View className="flex-row items-center gap-2 rounded-card bg-surface p-3">
            <SortableGrip label={t("manage.channels.move", { name: channel.name })} />
            <View className="min-w-0 flex-1 gap-1">
              <Text numberOfLines={1} className="font-bold text-ink">
                {`${channel.emoji} ${channel.name}`.trim()}
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                <Chip>{t("manage.channels.threads", { count: channel.threadCount })}</Chip>
                {channel.anonymous && <Chip>{t("anonymous.chip")}</Chip>}
                {channel.posting === MODERATORS && <Chip>{t("channel.readOnly")}</Chip>}
              </View>
            </View>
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
                void confirm({
                  title: t("manage.channels.deleteTitle", { name: channel.name }),
                  description: t("manage.channels.deleteBody"),
                  confirmLabel: t("delete"),
                  danger: true,
                  onConfirm: () => remove.write(channel.id),
                })
              }
            />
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
  const [name, setName] = useState(channel?.name ?? "");
  const [description, setDescription] = useState(channel?.description ?? "");
  const [emoji, setEmoji] = useState(channel?.emoji ?? "💬");
  const [staffOnly, setStaffOnly] = useState(channel?.posting === MODERATORS);
  const [anonymous, setAnonymous] = useState(channel?.anonymous ?? false);
  const [picking, setPicking] = useState(false);
  // Anonymous mode is fixed once a channel has threads.
  const modeLocked = Boolean(channel && channel.threadCount > 0);

  const save = useStaffWrite(
    `channel-form-${communityId}`,
    async (account, fields: ReturnType<typeof asked>): Promise<true> => {
      const boards = account.api.service(community.CommunityBoardService);
      if (channel)
        await boards.updateChannel({
          channelId: channel.id,
          ...fields,
          anonymous: modeLocked ? undefined : fields.anonymous,
        });
      else await boards.createChannel({ communityId, ...fields });
      return true;
    },
    () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.channels(communityId) });
      toast.success(t(channel ? "saved" : "manage.channels.added"));
      onClose();
    },
    { once: true, failed: () => {} },
  );
  const asked = () => ({
    name: name.trim(),
    description: description.trim(),
    emoji,
    posting: staffOnly ? MODERATORS : EVERYONE,
    anonymous,
  });
  return (
    <Sheet visible onClose={onClose} dismissible={!save.isPending} testID="channel-sheet">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {t(channel ? "manage.channels.editTitle" : "manage.channels.add")}
        </Text>
        <View pointerEvents={save.isPending ? "none" : "auto"} className="gap-4">
          <View className="flex-row items-end gap-2">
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
              <TextField
                testID="channel-form-name"
                label={t("manage.channels.name")}
                value={name}
                maxLength={CHANNEL_NAME_LENGTH}
                editable={!save.isPending}
                onChangeText={setName}
              />
            </View>
          </View>
          <TextField
            testID="channel-form-description"
            label={t("manage.channels.description")}
            value={description}
            maxLength={CHANNEL_DESCRIPTION_LENGTH}
            editable={!save.isPending}
            onChangeText={setDescription}
          />
          <View className="overflow-hidden rounded-card bg-surface-2">
            <SwitchRow
              testID="channel-staff-only"
              label={t("manage.channels.staffOnly")}
              hint={t("manage.channels.staffOnlyHint")}
              value={staffOnly}
              onChange={setStaffOnly}
            />
            <SwitchRow
              testID="channel-anonymous"
              label={t("manage.channels.anonymous")}
              hint={t(
                modeLocked ? "manage.channels.anonymousLocked" : "manage.channels.anonymousHint",
              )}
              value={anonymous}
              disabled={modeLocked}
              onChange={setAnonymous}
            />
          </View>
          {anonymous && <Notice>{t("anonymous.staffNote")}</Notice>}
        </View>
        <SheetError testID="channel-form-error">
          {save.error ? errorMessage(save.error, { namespace: NS }) : undefined}
        </SheetError>
        <Button
          testID="channel-form-save"
          block
          loading={save.isPending}
          disabled={!name.trim()}
          onPress={() => save.write(asked())}
        >
          {t(channel ? "save" : "manage.channels.addAction")}
        </Button>
      </ScrollView>
      <EmojiPicker
        visible={picking}
        custom={false}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          setEmoji(picked);
          setPicking(false);
        }}
      />
    </Sheet>
  );
}
