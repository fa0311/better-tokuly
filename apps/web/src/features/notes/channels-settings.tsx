import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { requiredRule } from "@tokuly/core/text-rules";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { channelClient, channelKeys, storeChannel, useChannelModerators } from "./channels-api";
import { ChannelForm } from "./channels-form";

type ManageTab = "edit" | "moderators" | "archive";

/**
 * Settings of a channel for its owner and moderators: editing it (not
 * while archived), its moderators (the owner names and removes them; a
 * moderator may step down) and, for the owner, archiving it.
 */
export function ChannelManageDialog({
  channel,
  onClose,
}: {
  channel: notes.NoteChannel;
  onClose(): void;
}) {
  const { t } = useTranslation("channels");
  const tabs: ManageTab[] = [
    ...(channel.archived ? [] : (["edit"] as const)),
    "moderators",
    ...(channel.isOwner ? (["archive"] as const) : []),
  ];
  const [tab, setTab] = useState<ManageTab>(tabs[0]!);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={t("manage.title")}>
      <Tabs<ManageTab>
        className="mb-4"
        value={tab}
        onChange={setTab}
        items={tabs.map((value) => ({ value, label: t(`manage.tabs.${value}`) }))}
      />
      {tab === "edit" && <ChannelForm channel={channel} onSaved={onClose} onCancel={onClose} />}
      {tab === "moderators" && <Moderators channel={channel} onLeft={onClose} />}
      {tab === "archive" && <ArchiveSection channel={channel} onDone={onClose} />}
    </Dialog>
  );
}

/** What the server says against the person typed, under the field. */
const HANDLE_REFUSALS = {
  USER_NOT_FOUND: "handle",
} as const;

function Moderators({ channel, onLeft }: { channel: notes.NoteChannel; onLeft(): void }) {
  const { t } = useTranslation("channels");
  const me = useMe();
  const queryClient = useQueryClient();
  const moderators = useChannelModerators(channel.id);
  const [leaving, setLeaving] = useState(false);
  const reload = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: channelKeys.moderators(channel.id) }),
      queryClient.invalidateQueries({ queryKey: channelKeys.channel(channel.id) }),
      queryClient.invalidateQueries({ queryKey: channelKeys.lists }),
    ]);

  const form = useAppForm({
    defaultValues: { handle: "" },
    onSubmit: async ({ value, formApi }) => {
      const by = { case: "handle", value: value.handle.trim().replace(/^@/, "") } as const;
      try {
        const { profile } = await profileClient().getProfile({ by });
        await channelClient().addChannelModerator({
          channelId: channel.id,
          userId: profile!.user!.id,
        });
        formApi.reset();
        say(NOTES_ANSWERS, "channels:manage.added");
        void reload();
      } catch (error) {
        showRefusal(formApi, error, HANDLE_REFUSALS, "channels");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.handle.trim() !== "");
  const remove = useMutation({
    mutationFn: (userId: string) =>
      channelClient().removeChannelModerator({ channelId: channel.id, userId }),
    onSuccess: (_, userId) => {
      void reload();
      if (userId === me?.user?.id) {
        say(NOTES_ANSWERS, "channels:manage.stepDownDone");
        onLeft();
      } else say(NOTES_ANSWERS, "channels:manage.removed");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "channels" })),
  });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("manage.moderatorsLead")}</p>
      {channel.isOwner && (
        <form.AppForm>
          <form.Form>
            <FieldRow className="flex items-end gap-2">
              <form.AppField
                name="handle"
                validators={{ onChange: requiredRule("USER_NOT_FOUND") }}
              >
                {(field) => (
                  <field.TextField
                    className="flex-1"
                    namespace="channels"
                    label={t("manage.addLabel")}
                    placeholder={t("manage.addPlaceholder")}
                  />
                )}
              </form.AppField>
              <form.SubmitButton icon={<UserPlus className="size-4" />} disabled={!typed}>
                {t("manage.add")}
              </form.SubmitButton>
            </FieldRow>
          </form.Form>
        </form.AppForm>
      )}
      {notRead(moderators) ? (
        <NotRead
          query={moderators}
          namespace="channels"
          loading={<Skeleton className="h-14 rounded-2xl" />}
        />
      ) : moderators.data?.length ? (
        <ul className="flex flex-col gap-1" aria-label={t("manage.tabs.moderators")}>
          {moderators.data.map((user) => (
            <li key={user.id}>
              <UserRow
                user={user}
                size="sm"
                nameClassName="font-bold"
                className="rounded-2xl px-2 py-2"
              >
                {channel.isOwner && (
                  <Button
                    variant="ghost"
                    size="sm"
                    loading={remove.isPending && remove.variables === user.id}
                    onClick={() => remove.mutate(user.id)}
                  >
                    {t("manage.remove")}
                  </Button>
                )}
              </UserRow>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
          {t("manage.moderatorsEmpty")}
        </p>
      )}
      {channel.isModerator && !channel.isOwner && (
        <Button variant="secondary" onClick={() => setLeaving(true)}>
          {t("manage.stepDown")}
        </Button>
      )}
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title={t("manage.stepDownTitle")}
        description={t("manage.stepDownBody")}
        confirmLabel={t("manage.stepDown")}
        danger
        loading={remove.isPending}
        onConfirm={() => me?.user && remove.mutate(me.user.id)}
      />
    </div>
  );
}

function ArchiveSection({ channel, onDone }: { channel: notes.NoteChannel; onDone(): void }) {
  const { t } = useTranslation("channels");
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const archive = useMutation({
    mutationFn: async (archived: boolean) =>
      (await channelClient().archiveChannel({ channelId: channel.id, archived })).channel!,
    onSuccess: (updated) => {
      storeChannel(queryClient, updated);
      say(
        NOTES_ANSWERS,
        updated.archived ? "channels:manage.archivedDone" : "channels:manage.unarchivedDone",
      );
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "channels" })),
  });
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("manage.archiveLead")}</p>
      {channel.archived ? (
        <Button variant="lime" loading={archive.isPending} onClick={() => archive.mutate(false)}>
          {t("manage.unarchive")}
        </Button>
      ) : (
        <Button variant="danger" onClick={() => setConfirming(true)}>
          {t("manage.archive")}
        </Button>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("manage.archiveTitle")}
        description={t("manage.archiveBody")}
        confirmLabel={t("manage.archive")}
        danger
        loading={archive.isPending}
        onConfirm={() => archive.mutate(true)}
      />
    </div>
  );
}
