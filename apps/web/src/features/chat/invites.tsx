import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import {
  GROUP_INVITE_EXPIRIES,
  GROUP_INVITE_USES,
  groupInviteExpiryKey,
  groupInviteHref,
} from "@tokuly/core/chat";
import { formatterLocale } from "@tokuly/i18n";
import { Check, Copy, Plus, QrCode, Trash2, X } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { nameOf, UserHandle, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { copyAndSay } from "#/lib/clipboard";
import { useTranslation } from "#/lib/use-translation";
import { chatKeys, conversationClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { putAnswer } from "./conversations";
import { errorMessage } from "./errors";
import { SectionTitle } from "./parts";

/** The link an invite opens on this site (its QR code carries the same). */
const linkOf = (invite: chat.GroupInvite) =>
  `${window.location.origin}${groupInviteHref(invite.code)}`;

/** The people waiting to be let into a group; read by its managers only. */
export function useJoinRequests(conversationId: string, enabled: boolean) {
  return useQuery({
    queryKey: chatKeys.joinRequests(conversationId),
    queryFn: () => conversationClient().listGroupJoinRequests({ conversationId }),
    enabled,
  });
}

/**
 * People who asked to join by an invite and wait for a manager: let them in
 * or turn them away. Renders nothing while nobody waits.
 */
export function JoinRequests() {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const requests = useJoinRequests(conversation.id, true);
  const respond = useMutation({
    mutationFn: ({ request, approve }: { request: chat.GroupJoinRequest; approve: boolean }) =>
      conversationClient().respondToGroupJoinRequest({
        conversationId: conversation.id,
        userId: request.user?.id ?? "",
        approve,
      }),
    onSuccess: (_answer, { request, approve }) => {
      toast.success(
        approve
          ? t("invite.approved", { name: nameOf({ user: request.user }) })
          : t("invite.declined"),
      );
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: chatKeys.joinRequests(conversation.id) });
      void queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });
    },
  });
  const rows = requests.data?.requests ?? [];
  if (rows.length === 0) return null;
  return (
    <section data-testid="join-requests">
      <SectionTitle className="px-0">{t("invite.requests", { count: rows.length })}</SectionTitle>
      <ul className="-mx-2 flex flex-col">
        {rows.map((request) => {
          if (!request.user) return null;
          const name = nameOf({ user: request.user });
          return (
            <li key={request.user.id} className="flex items-center gap-3 rounded-2xl px-2 py-1.5">
              <Avatar user={request.user} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">
                  <UserName user={request.user} />
                </span>
                <UserHandle user={request.user} className="block text-xs text-ink-soft" />
              </span>
              <Button
                size="icon-sm"
                variant="lime"
                aria-label={t("invite.approve", { name })}
                disabled={respond.isPending}
                onClick={() => respond.mutate({ request, approve: true })}
              >
                <Check className="size-4" />
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={t("invite.decline", { name })}
                disabled={respond.isPending}
                onClick={() => respond.mutate({ request, approve: false })}
              >
                <X className="size-4" />
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * A group's invite links, for its owner and admins: make one (with an
 * optional expiry and number of uses), show it as a link and a QR code,
 * turn it off, and choose whether joiners wait for approval.
 */
export function GroupInvitesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t, i18n } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const invites = useQuery({
    queryKey: chatKeys.invites(conversation.id),
    queryFn: () => conversationClient().listGroupInvites({ conversationId: conversation.id }),
    enabled: open,
  });
  const [expiry, setExpiry] = useState("604800");
  const [uses, setUses] = useState("0");
  const [showing, setShowing] = useState<chat.GroupInvite>();
  const [revoking, setRevoking] = useState<chat.GroupInvite>();
  const refresh = () => queryClient.invalidateQueries({ queryKey: chatKeys.invites(conversation.id) });

  const create = useMutation({
    mutationFn: () =>
      conversationClient().createGroupInvite({
        conversationId: conversation.id,
        expiresInSeconds: Number(expiry),
        maxUses: Number(uses),
      }),
    onSuccess: ({ invite }) => {
      void refresh();
      if (invite) setShowing(invite);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const revoke = useMutation({
    mutationFn: (invite: chat.GroupInvite) =>
      conversationClient().revokeGroupInvite({
        conversationId: conversation.id,
        inviteId: invite.id,
      }),
    onSuccess: () => {
      setRevoking(undefined);
      void refresh();
      toast(t("invite.revoked"));
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const approval = useMutation({
    mutationFn: (joinApproval: boolean) =>
      putAnswer(queryClient, conversation.id, () =>
        conversationClient().updateGroup({ conversationId: conversation.id, joinApproval }),
      ),
    onError: (error) => toast.error(errorMessage(error)),
  });
  const until = (invite: chat.GroupInvite) =>
    invite.expiresAt
      ? t("invite.expires", {
          time: new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date(toMillis(invite.expiresAt))),
        })
      : t("invite.noExpiry");
  const rows = invites.data?.invites ?? [];

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("invite.title")}
        description={t("invite.lead")}
      >
        <div className="flex flex-col gap-4">
          <div className="-mx-3">
            <SwitchRow
              label={t("invite.approval")}
              hint={t("invite.approvalHint")}
              checked={conversation.joinApproval}
              disabled={approval.isPending}
              onChange={(on) => approval.mutate(on)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label={t("invite.expiry")}
              value={expiry}
              onChange={setExpiry}
              options={GROUP_INVITE_EXPIRIES.map((seconds) => ({
                value: String(seconds),
                label: t(groupInviteExpiryKey(seconds)),
              }))}
            />
            <SelectField
              label={t("invite.maxUses")}
              value={uses}
              onChange={setUses}
              options={GROUP_INVITE_USES.map((count) => ({
                value: String(count),
                label: count === 0 ? t("invite.unlimited") : t("invite.people", { count }),
              }))}
            />
          </div>
          <Button
            icon={<Plus className="size-4" />}
            loading={create.isPending}
            onClick={() => create.mutate()}
          >
            {t("invite.create")}
          </Button>
          {invites.isPending ? (
            <Skeleton className="h-20" />
          ) : invites.isError ? (
            <p className="text-sm text-danger">{errorMessage(invites.error)}</p>
          ) : rows.length === 0 ? (
            <EmptyState emoji="💌" title={t("invite.empty")} body={t("invite.emptyBody")} />
          ) : (
            <ul className="flex flex-col gap-2" data-testid="group-invites">
              {rows.map((invite) => (
                <li key={invite.id} className="rounded-card bg-surface-2 p-3">
                  <div className="flex items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-bold">{linkOf(invite)}</p>
                    <Button
                      variant="secondary"
                      size="icon-sm"
                      aria-label={t("invite.copy")}
                      onClick={() => void copyAndSay(linkOf(invite), t("invite.copied"))}
                    >
                      <Copy className="size-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="icon-sm"
                      aria-label={t("invite.qr")}
                      onClick={() => setShowing(invite)}
                    >
                      <QrCode className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t("invite.revoke")}
                      onClick={() => setRevoking(invite)}
                    >
                      <Trash2 className="size-4 text-danger" />
                    </Button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Chip>
                      {invite.maxUses > 0
                        ? t("invite.usesOf", { count: invite.useCount, max: invite.maxUses })
                        : t("invite.uses", { count: invite.useCount })}
                    </Chip>
                    <Chip>{until(invite)}</Chip>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Dialog>
      <InviteQrDialog
        invite={showing}
        name={conversation.name}
        onClose={() => setShowing(undefined)}
      />
      <ConfirmDialog
        open={Boolean(revoking)}
        onOpenChange={(next) => !next && setRevoking(undefined)}
        title={t("invite.revokeTitle")}
        description={t("invite.revokeBody")}
        confirmLabel={t("invite.revokeAction")}
        danger
        loading={revoke.isPending}
        onConfirm={() => revoking && revoke.mutate(revoking)}
      />
    </>
  );
}

/** An invite to show or send: its QR code and its link. */
function InviteQrDialog({
  invite,
  name,
  onClose,
}: {
  invite: chat.GroupInvite | undefined;
  name: string;
  onClose(): void;
}) {
  const { t } = useTranslation("chat");
  const [qr, setQr] = useState("");
  const link = invite ? linkOf(invite) : "";
  useEffect(() => {
    if (!link) return;
    let cancelled = false;
    setQr("");
    QRCode.toDataURL(link, { margin: 1, width: 480, color: { dark: "#17122b", light: "#ffffff" } })
      .then((dataUrl) => {
        if (!cancelled) setQr(dataUrl);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [link]);
  return (
    <Dialog
      open={Boolean(invite)}
      onOpenChange={(open) => !open && onClose()}
      title={t("invite.qrTitle", { name })}
      description={t("invite.qrBody")}
    >
      {invite && (
        <div className="flex flex-col items-center gap-4">
          <div className="sticker grid size-56 place-items-center rounded-card bg-white p-3">
            {qr && <img src={qr} alt={t("invite.qrAlt")} className="size-full" />}
          </div>
          <p className="max-w-full break-all text-center text-sm text-ink-soft">{link}</p>
          <Button
            icon={<Copy className="size-4" />}
            onClick={() => void copyAndSay(link, t("invite.copied"))}
          >
            {t("invite.copy")}
          </Button>
        </div>
      )}
    </Dialog>
  );
}
