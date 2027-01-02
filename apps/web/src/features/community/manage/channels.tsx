import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { GripVertical, Lock, Pencil, Trash2, VenetianMask } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FieldRow } from "#/components/ui/field";
import { changedFrom, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Sortable } from "#/components/ui/sortable";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiPicker } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { boardClient, NS, useChannels } from "../api";
import type { SectionProps } from "./manage-screen";

const MODERATORS = community.PostingPolicy.MODERATORS;

/** The channels of a community: add, edit, put in order, delete. */
export function ChannelsSection({ community: c, creating, onCreating }: SectionProps) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const channels = useChannels(c.id);
  const [editing, setEditing] = useState<community.Channel>();
  const [deleting, setDeleting] = useState<community.Channel>();
  const refresh = () =>
    void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

  const reorder = useMutation({
    mutationFn: (ordered: community.Channel[]) =>
      boardClient().reorderChannels({
        communityId: c.id,
        channelIds: ordered.map((channel) => channel.id),
      }),
    onMutate: (ordered) => queryClient.setQueryData(communityKeys.channels(c.id), ordered),
    onSuccess: ({ channels: next }) => queryClient.setQueryData(communityKeys.channels(c.id), next),
    onError: (error) => {
      refresh();
      onError(error);
    },
  });
  const remove = useMutation({
    mutationFn: (channelId: string) => boardClient().deleteChannel({ channelId }),
    onSuccess: () => {
      refresh();
      void queryClient.invalidateQueries({ queryKey: communityKeys.threadLists(c.id) });
      say(COMMUNITY_ANSWERS, "manage.channels.deleted");
    },
    onError,
  });

  if (notRead(channels))
    return <NotRead query={channels} loading={<Skeleton className="h-40" />} namespace={NS} />;
  const list = channels.data ?? [];
  return (
    <div className="flex flex-col gap-3">
      <Sortable
        items={list}
        getKey={(channel) => channel.id}
        onReorder={(ordered) => reorder.mutate(ordered)}
        className="flex flex-col gap-2"
      >
        {(channel, { grip, dragging }) => (
          <div
            className={cn("flex items-center rounded-card bg-surface ps-2", dragging && "sticker")}
          >
            <button
              type="button"
              {...grip}
              aria-label={t("manage.channels.move", { name: channel.name })}
              className="grid size-9 shrink-0 cursor-grab place-items-center rounded-full text-ink-faint hover:bg-surface-2"
            >
              <GripVertical className="size-5" />
            </button>
            <Row
              className="flex-1"
              title={`${channel.emoji} ${channel.name}`}
              below={
                <span className="mt-0.5 flex flex-wrap gap-1.5">
                  <Chip>{t("manage.channels.threads", { count: channel.threadCount })}</Chip>
                  {channel.anonymous && (
                    <Chip>
                      <VenetianMask className="size-3" />
                      {t("anonymous.chip")}
                    </Chip>
                  )}
                  {channel.posting === MODERATORS && (
                    <Chip>
                      <Lock className="size-3" />
                      {t("channel.readOnly")}
                    </Chip>
                  )}
                </span>
              }
            >
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("manage.channels.edit", { name: channel.name })}
                onClick={() => setEditing(channel)}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={list.length <= 1}
                aria-label={t("manage.channels.delete", { name: channel.name })}
                onClick={() => setDeleting(channel)}
              >
                <Trash2 className="size-4 text-danger" />
              </Button>
            </Row>
          </div>
        )}
      </Sortable>
      {(creating || editing) && (
        <ChannelDialog
          communityId={c.id}
          channel={editing}
          onClose={() => {
            setEditing(undefined);
            onCreating(false);
          }}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("manage.channels.deleteTitle", { name: deleting?.name })}
        description={t("manage.channels.deleteBody")}
        confirmLabel={t("delete")}
        danger
        send={async () => deleting && remove.mutateAsync(deleting.id)}
      />
    </div>
  );
}

function ChannelDialog({
  communityId,
  channel,
  onClose,
}: {
  communityId: string;
  channel?: community.Channel;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  // Anonymous mode is fixed once a channel has threads.
  const modeLocked = Boolean(channel && channel.threadCount > 0);
  const opened = {
    name: channel?.name ?? "",
    description: channel?.description ?? "",
    emoji: channel?.emoji ?? "💬",
    staffOnly: channel?.posting === MODERATORS,
    anonymous: channel?.anonymous ?? false,
  };
  const fieldsOf = (value: typeof opened) => ({
    name: value.name.trim(),
    description: value.description.trim(),
    emoji: value.emoji,
    posting: value.staffOnly ? MODERATORS : community.PostingPolicy.EVERYONE,
    anonymous: value.anonymous,
  });
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      const fields = fieldsOf(value);
      try {
        if (channel)
          await boardClient().updateChannel({
            channelId: channel.id,
            ...channelChanges(fieldsOf(changedFrom(formApi, opened)), fields),
          });
        else await boardClient().createChannel({ communityId, ...fields });
        void queryClient.invalidateQueries({ queryKey: communityKeys.channels(communityId) });
        say(COMMUNITY_ANSWERS, channel ? "saved" : "manage.channels.added");
        if (!channel || savedWhole(formApi, value)) onClose();
      } catch (error) {
        showRefusal(formApi, error, CHANNEL_FIELD_OF_REASON, NS);
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={channel ? t("manage.channels.editTitle") : t("manage.channels.add")}
        submitLabel={channel ? t("save") : t("manage.channels.addAction")}
        cancelLabel={false}
      >
        <FieldRow>
          <form.AppField name="emoji">
            {(field) => (
              <field.Control>
                {(value: string, change) => (
                  <EmojiPicker
                    unicodeOnly
                    side="bottom"
                    onPick={change}
                    trigger={
                      <button
                        type="button"
                        aria-label={t("manage.channels.emoji")}
                        className="grid size-12 shrink-0 place-items-center rounded-control border-2 border-line bg-surface text-2xl"
                      >
                        {value || "＋"}
                      </button>
                    }
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="name" validators={{ onChange: channelNameRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="community"
                label={t("manage.channels.name")}
                maxLength={CHANNEL_NAME_LENGTH}
              />
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField name="description" validators={{ onChange: channelDescriptionRule }}>
          {(field) => (
            <field.TextField
              namespace="community"
              label={t("manage.channels.description")}
              maxLength={CHANNEL_DESCRIPTION_LENGTH}
            />
          )}
        </form.AppField>

        <div className="rounded-2xl bg-surface-2 p-1">
          <form.AppField name="staffOnly">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow
                    label={t("manage.channels.staffOnly")}
                    hint={t("manage.channels.staffOnlyHint")}
                    checked={value}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="anonymous">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow
                    label={t("manage.channels.anonymous")}
                    hint={
                      modeLocked
                        ? t("manage.channels.anonymousLocked")
                        : t("manage.channels.anonymousHint")
                    }
                    checked={value}
                    disabled={modeLocked}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        </div>
        <form.Subscribe selector={(state) => state.values.anonymous}>
          {(anonymous) => anonymous && <Notice>{t("anonymous.staffNote")}</Notice>}
        </form.Subscribe>
      </FormDialog>
    </form.AppForm>
  );
}
