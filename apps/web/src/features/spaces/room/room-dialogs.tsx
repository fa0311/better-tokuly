import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { spaces } from "@tokuly/api";
import { roomInviteSubject, roomLinks } from "@tokuly/core/invites";
import { answerSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import {
  PIN_FIELD_OF_REASON,
  PIN_TEXT_MAX,
  PIN_URL_MAX,
  pinTextRule,
  pinUrlRule,
} from "@tokuly/core/spaces/rules";
import { toast } from "sonner";
import { UserRow } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { PaneSpinner } from "#/components/ui/spinner";
import { InviteSheet } from "#/features/invites";
import { roomInviteClient } from "#/features/invites/client";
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
    say(SPACES_ANSWERS, note.text || note.url ? "toast.pinned" : "toast.unpinned");
  };
  const unpin = useMutation({
    mutationFn: () => pin({ text: "", url: "" }),
    onSuccess: () => onOpenChange(false),
    onError: fail,
  });
  const form = useAppForm({
    defaultValues: { text: space.pin?.text ?? "", url: space.pin?.url ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await pin({ text: value.text.trim(), url: value.url.trim() });
        if (savedWhole(formApi, value)) onOpenChange(false);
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
          space.pin && {
            label: t("pin.unpin"),
            loading: unpin.isPending,
            onClick: () => unpin.mutate(),
          }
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
              kind="url"
              namespace="spaces"
              label={t("pin.url")}
              placeholder="https://"
              maxLength={PIN_URL_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/** Inviting to the room (`#/features/invites`); moderators also see who was asked and can take it back. */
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
  const invites = useSpaceInvites(space.id, open && moderator);
  const invited =
    invites.data?.pages.flatMap((page) => page.invites.flatMap(({ user }) => user ?? [])) ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: spacesKeys.invites(space.id) });
  const revoke = useMutation({
    mutationFn: (userId: string) => spaceClient().revokeSpaceInvite({ spaceId: space.id, userId }),
    onSuccess: refresh,
    onError: fail,
  });
  return (
    <InviteSheet
      open={open}
      onOpenChange={onOpenChange}
      room={{
        name: space.title,
        namespace: "spaces",
        links: roomLinks(roomInviteClient, "space", space.id),
        subjectOf: roomInviteSubject,
        friends: {
          lead: t("invites.pickBody"),
          taken: invited.map(({ id }) => id),
          invite: async (userIds) => {
            const { invitedCount } = await spaceClient().inviteToSpace({
              spaceId: space.id,
              userIds,
            });
            void refresh();
            return invitedCount;
          },
        },
        invited: moderator
          ? {
              people: invited,
              takeBack: (userId) => revoke.mutate(userId),
              more: <LoadMore query={invites} />,
            }
          : undefined,
      }}
    />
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
                    sending={unban.isPending}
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
