import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { spaces } from "@tokuly/api";
import { answerSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import {
  PIN_FIELD_OF_REASON,
  PIN_TEXT_MAX,
  PIN_URL_MAX,
  pinTextRule,
  pinUrlRule,
} from "@tokuly/core/spaces/rules";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow } from "#/components/identity";
import { PeoplePickerDialog } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { PaneSpinner } from "#/components/ui/spinner";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { spaceClient, useBans, useSpaceInvites } from "../api";

const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));

/** Pins a note, a link or both at the top of the room; both empty unpins. */
export function PinDialog({
  space,
  open,
  onOpenChange,
}: {
  space: spaces.Space;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const pin = async (note: { text: string; url: string }) => {
    await answerSpace(queryClient, space.id, spaceClient().setPin({ spaceId: space.id, ...note }));
    onOpenChange(false);
    say(SPACES_ANSWERS, note.text || note.url ? "toast.pinned" : "toast.unpinned");
  };
  const unpin = useMutation({ mutationFn: () => pin({ text: "", url: "" }), onError: fail });
  const form = useAppForm({
    defaultValues: { text: space.pin?.text ?? "", url: space.pin?.url ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await pin({ text: value.text.trim(), url: value.url.trim() });
      } catch (error) {
        showRefusal(formApi, error, PIN_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const empty = useStore(form.store, ({ values }) => !values.text.trim() && !values.url.trim());
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("pin.title")}
        description={t("pin.body")}
        cancelLabel={false}
        aside={
          space.pin && (
            <Button variant="ghost" loading={unpin.isPending} onClick={() => unpin.mutate()}>
              {t("pin.unpin")}
            </Button>
          )
        }
        submitLabel={t("pin.save")}
        submitProps={{ disabled: empty || unpin.isPending }}
      >
        <form.AppField name="text" validators={{ onChange: pinTextRule }}>
          {(field) => (
            <field.TextArea
              namespace="spaces"
              label={t("pin.text")}
              placeholder={t("pin.textPlaceholder")}
              maxLength={PIN_TEXT_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="url" validators={{ onChange: pinUrlRule }}>
          {(field) => (
            <field.TextField
              namespace="spaces"
              label={t("pin.url")}
              type="url"
              inputMode="url"
              placeholder="https://"
              maxLength={PIN_URL_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/** Invites friends to the room; moderators also see who holds an invitation and can take it back. */
export function InvitesDialog({
  space,
  moderator,
  open,
  onOpenChange,
}: {
  space: spaces.Space;
  moderator: boolean;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState(false);
  const invites = useSpaceInvites(space.id, open && moderator);
  const invited = invites.data?.pages.flatMap((page) => page.invites) ?? [];
  const refresh = () =>
    void queryClient.invalidateQueries({ queryKey: spacesKeys.invites(space.id) });

  const invite = useMutation({
    mutationFn: (userIds: string[]) => spaceClient().inviteToSpace({ spaceId: space.id, userIds }),
    onSuccess: (response) => {
      setPicking(false);
      refresh();
      say(SPACES_ANSWERS, response.invitedCount > 0 ? "toast.invited" : "toast.invitedNone", {
        count: response.invitedCount,
      });
      if (!moderator) onOpenChange(false);
    },
    onError: fail,
  });
  const revoke = useMutation({
    mutationFn: (userId: string) => spaceClient().revokeSpaceInvite({ spaceId: space.id, userId }),
    onSuccess: refresh,
    onError: fail,
  });

  const picker = (
    <PeoplePickerDialog
      open={moderator ? picking : open}
      onOpenChange={moderator ? setPicking : onOpenChange}
      title={t("invites.pick")}
      description={t("invites.pickBody")}
      taken={invited.flatMap((entry) => (entry.user ? [entry.user.id] : []))}
      confirmLabel={t("invites.send")}
      loading={invite.isPending}
      onConfirm={(users) => {
        if (users.length === 0) return moderator ? setPicking(false) : onOpenChange(false);
        invite.mutate(users.map((user) => user.id));
      }}
    />
  );
  // Whoever is not a moderator goes straight to choosing friends.
  if (!moderator) return picker;

  return (
    <>
      <Dialog
        open={open && !picking}
        onOpenChange={onOpenChange}
        title={t("invites.title")}
        footer={
          <Button block icon={<UserPlus className="size-4" />} onClick={() => setPicking(true)}>
            {t("invites.add")}
          </Button>
        }
      >
        {notRead(invites) ? (
          <NotRead query={invites} loading={<PaneSpinner />} />
        ) : invited.length === 0 ? (
          <p className="py-6 text-center text-sm font-bold text-ink-faint">{t("invites.empty")}</p>
        ) : (
          <ul className="flex flex-col">
            {invited.map((entry) => (
              <li key={entry.user?.id}>
                <UserRow user={entry.user} className="rounded-2xl px-2 py-2">
                  {
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={revoke.isPending}
                      onClick={() => entry.user && revoke.mutate(entry.user.id)}
                    >
                      {t("invites.revoke")}
                    </Button>
                  }
                </UserRow>
              </li>
            ))}
            <LoadMore query={invites} />
          </ul>
        )}
      </Dialog>
      {picker}
    </>
  );
}

/** The people banned from the room, with a way to let them back in. */
export function BansDialog({
  space,
  open,
  onOpenChange,
}: {
  space: spaces.Space;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const bans = useBans(space.id, open);
  const banned = bans.data?.pages.flatMap((page) => page.bans) ?? [];
  const unban = useMutation({
    mutationFn: (userId: string) => spaceClient().unbanUser({ spaceId: space.id, userId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: spacesKeys.bans(space.id) });
      say(SPACES_ANSWERS, "toast.unbanned");
    },
    onError: fail,
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={t("bans.title")}>
      {notRead(bans) ? (
        <NotRead query={bans} loading={<PaneSpinner />} />
      ) : banned.length === 0 ? (
        <p className="py-6 text-center text-sm font-bold text-ink-faint">{t("bans.empty")}</p>
      ) : (
        <ul className="flex flex-col">
          {banned.map((ban) => (
            <li key={ban.user?.id}>
              <UserRow user={ban.user} className="rounded-2xl px-2 py-2">
                {
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={unban.isPending}
                    onClick={() => ban.user && unban.mutate(ban.user.id)}
                  >
                    {t("bans.unban")}
                  </Button>
                }
              </UserRow>
            </li>
          ))}
          <LoadMore query={bans} />
        </ul>
      )}
    </Dialog>
  );
}
