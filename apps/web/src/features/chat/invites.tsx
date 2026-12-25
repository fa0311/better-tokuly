import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type groupInvites, toMillis } from "@tokuly/api";
import {
  canInvite,
  GROUP_INVITE_EXPIRIES,
  GROUP_INVITE_EXPIRY_DEFAULT,
  GROUP_INVITE_USES,
  groupInviteExpiryKey,
  groupInviteQueries,
  groupInviteSubject,
  isAnonymous,
  manages,
  personId,
} from "@tokuly/core/chat";
import { ownAddress } from "@tokuly/core/hosts";
import {
  Check,
  ChevronRight,
  Copy,
  Link2,
  Plus,
  RefreshCw,
  Share2,
  Trash2,
  UserRoundCheck,
  UserRoundX,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { useShareEntries } from "#/features/engagement";
import { copyAndSay } from "#/lib/clipboard";
import { useTranslation } from "#/lib/use-translation";
import { chatKeys, conversationClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { putAnswer } from "./conversations";
import { errorMessage } from "./errors";
import { inviteClient } from "./invite-client";
import { SectionTitle } from "./parts";
import { dateTime } from "./text";

type Opened = "invites" | "requests" | "removed";

/** The three dialogs are as tall whatever is in them: a list that arrives moves nothing. */
const TALL = "h-[85dvh] sm:h-[min(44rem,calc(100dvh-4rem))]";

/**
 * How people come into a group without a friend in it, as rows of its info panel: the invite
 * links for whoever may make them; who waits to be let in and who was removed, for its managers.
 */
export function GroupDoor() {
  const { t } = useTranslation("chat");
  const { conversation } = useConversationContext();
  const [opened, setOpened] = useState<Opened>();
  const managing = manages(conversation.viewer?.role);
  const requests = useQuery({
    ...groupInviteQueries.requests(inviteClient, conversation.id),
    enabled: managing,
  });
  if (!canInvite(conversation)) return null;
  const close = (open: boolean) => !open && setOpened(undefined);
  return (
    <section className="-mx-3" data-testid="group-door">
      <DoorRow icon={<Link2 />} label={t("invite.title")} onClick={() => setOpened("invites")} />
      {managing && (
        <>
          <DoorRow
            icon={<UserRoundCheck />}
            label={t("invite.requests")}
            count={requests.data?.length}
            onClick={() => setOpened("requests")}
          />
          <DoorRow
            icon={<UserRoundX />}
            label={t("invite.removed")}
            onClick={() => setOpened("removed")}
          />
        </>
      )}
      <InvitesDialog open={opened === "invites"} onOpenChange={close} />
      <RequestsDialog open={opened === "requests"} onOpenChange={close} />
      <RemovedDialog open={opened === "removed"} onOpenChange={close} />
    </section>
  );
}

function DoorRow({
  icon,
  label,
  count,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  count?: number;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 py-2 text-start hover:bg-surface-2 [&>svg]:size-5 [&>svg]:shrink-0"
    >
      {icon}
      <span className="min-w-0 flex-1 font-bold">{label}</span>
      {count ? (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-pink px-1.5 text-xs font-black text-white">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
      <ChevronRight className="text-ink-faint rtl:-scale-x-100" />
    </button>
  );
}

function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-14" />
      ))}
    </div>
  );
}

/**
 * What an invite allows, in words: how many used it (not told in an anonymous group, where it would
 * say who a persona is), and until when it works.
 */
function useTerms() {
  const { t } = useTranslation("chat");
  const { conversation } = useConversationContext();
  return (invite: groupInvites.GroupInvite) => {
    const uses =
      invite.maxUses > 0
        ? t("invite.usesOf", { count: invite.useCount, max: invite.maxUses })
        : t("invite.uses", { count: invite.useCount });
    const until = !invite.active
      ? t("invite.ended")
      : invite.expiresAt
        ? t("invite.expires", { time: dateTime(toMillis(invite.expiresAt)) })
        : t("invite.noExpiry");
    return isAnonymous(conversation) ? until : `${uses} · ${until}`;
  };
}

/** The links of a group: make one, open one, and (for managers) who may make them and how people get in. */
function InvitesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const terms = useTerms();
  const invites = useQuery({
    ...groupInviteQueries.invites(inviteClient, conversation.id),
    enabled: open,
  });
  const [expiry, setExpiry] = useState(String(GROUP_INVITE_EXPIRY_DEFAULT));
  const [uses, setUses] = useState("0");
  // The one shown stays while its dialog animates out.
  const [shown, setShown] = useState<groupInvites.GroupInvite>();
  const [showing, setShowing] = useState(false);
  const show = (invite: groupInvites.GroupInvite) => {
    setShown(invite);
    setShowing(true);
  };
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: chatKeys.invites(conversation.id) });

  const create = useMutation({
    mutationFn: () =>
      inviteClient().createGroupInvite({
        conversationId: conversation.id,
        expiresInSeconds: Number(expiry),
        maxUses: Number(uses),
      }),
    onSuccess: ({ invite }) => {
      void refresh();
      if (invite) show(invite);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const settings = useMutation({
    mutationFn: (change: { joinApproval?: boolean; membersCanInvite?: boolean }) =>
      putAnswer(queryClient, conversation.id, () =>
        conversationClient().updateGroup({ conversationId: conversation.id, ...change }),
      ),
    // Turning the members' links off ends those there are.
    onSuccess: () => refresh(),
    onError: (error) => toast.error(errorMessage(error)),
  });
  const asked = settings.isPending ? settings.variables : undefined;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("invite.title")}
        description={t("invite.lead")}
        className={TALL}
      >
        <div className="flex flex-col gap-4">
          {manages(conversation.viewer?.role) && (
            <div className="-mx-3">
              <SwitchRow
                label={t("invite.approval")}
                hint={t("invite.approvalHint")}
                checked={asked?.joinApproval ?? conversation.joinApproval}
                disabled={settings.isPending}
                onChange={(joinApproval) => settings.mutate({ joinApproval })}
              />
              {!isAnonymous(conversation) && (
                <SwitchRow
                  label={t("invite.membersCan")}
                  hint={t("invite.membersCanHint")}
                  checked={asked?.membersCanInvite ?? conversation.membersCanInvite}
                  disabled={settings.isPending}
                  onChange={(membersCanInvite) => settings.mutate({ membersCanInvite })}
                />
              )}
            </div>
          )}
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
            {!isAnonymous(conversation) && (
              <SelectField
                label={t("invite.maxUses")}
                value={uses}
                onChange={setUses}
                options={GROUP_INVITE_USES.map((count) => ({
                  value: String(count),
                  label: count === 0 ? t("invite.unlimited") : t("invite.people", { count }),
                }))}
              />
            )}
          </div>
          <Button
            icon={<Plus className="size-4" />}
            loading={create.isPending}
            onClick={() => create.mutate()}
          >
            {t("invite.create")}
          </Button>
          {invites.isPending ? (
            <RowsSkeleton />
          ) : invites.isLoadingError ? (
            <LoadFailed error={invites.error} retry={() => void invites.refetch()} />
          ) : invites.data?.length ? (
            <ul className="-mx-3 flex flex-col" data-testid="group-invites">
              {invites.data.map((invite) => (
                <li key={invite.id}>
                  <button
                    type="button"
                    onClick={() => show(invite)}
                    className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 py-2 text-start hover:bg-surface-2"
                  >
                    <span className="min-w-0 flex-1">
                      <span
                        className={
                          invite.active
                            ? "block truncate font-bold"
                            : "block truncate font-bold text-ink-faint"
                        }
                      >
                        {invite.code}
                      </span>
                      <span className="block truncate text-sm text-ink-soft">
                        {invite.creator && `${nameOf({ user: invite.creator })} · `}
                        {terms(invite)}
                      </span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-ink-faint rtl:-scale-x-100" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState emoji="💌" title={t("invite.empty")} body={t("invite.emptyBody")} />
          )}
        </div>
      </Dialog>
      {shown && (
        <InviteDialog
          key={shown.id}
          invite={shown}
          open={showing && open}
          onOpenChange={setShowing}
          onChanged={(next) => {
            void refresh();
            if (next) show(next);
            else setShowing(false);
          }}
        />
      )}
    </>
  );
}

/** One invite: its QR code and link to pass on, changing or ending it, and who joined by it. */
function InviteDialog({
  invite,
  open,
  onOpenChange,
  onChanged,
}: {
  invite: groupInvites.GroupInvite;
  open: boolean;
  onOpenChange(open: boolean): void;
  /** It ended; `next` is the one that took its place. */
  onChanged(next?: groupInvites.GroupInvite): void;
}) {
  const { t } = useTranslation(["chat", "common"]);
  const { conversation } = useConversationContext();
  const terms = useTerms();
  const share = useShareEntries(groupInviteSubject(invite), { title: conversation.name });
  const [asking, setAsking] = useState<"reset" | "revoke">("revoke");
  const [confirming, setConfirming] = useState(false);
  const ask = (what: "reset" | "revoke") => {
    setAsking(what);
    setConfirming(true);
  };
  const which = { conversationId: conversation.id, inviteId: invite.id };
  const end = useMutation({
    mutationFn: async (what: "reset" | "revoke") => {
      if (what === "reset") return (await inviteClient().resetGroupInvite(which)).invite;
      await inviteClient().revokeGroupInvite(which);
    },
    onSuccess: (next) => {
      setConfirming(false);
      toast.success(next ? t("invite.resetDone") : t("invite.revoked"));
      onChanged(next);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("invite.qrTitle", { name: conversation.name })}
        description={invite.active ? t("invite.qrBody") : t("invite.ended")}
        className={TALL}
      >
        <div className="flex flex-col gap-4" data-testid="group-invite-detail">
          {invite.active && (
            <>
              <InviteQr url={invite.url} />
              <p className="break-all text-center text-sm font-bold" data-testid="invite-url">
                {ownAddress(invite.url)}
              </p>
            </>
          )}
          <p className="text-center text-sm text-ink-soft">{terms(invite)}</p>
          {invite.active && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  icon={<Copy className="size-4 shrink-0" />}
                  onClick={() => void copyAndSay(invite.url, t("invite.copied"))}
                >
                  {t("invite.copy")}
                </Button>
                <Menu
                  title={t("common:actions.share")}
                  actions={share.actions}
                  trigger={
                    <Button variant="secondary" icon={<Share2 className="size-4" />}>
                      {t("common:actions.share")}
                    </Button>
                  }
                />
              </div>
              <div className="flex flex-col">
                <Button
                  variant="ghost"
                  className="justify-start"
                  icon={<RefreshCw className="size-4" />}
                  onClick={() => ask("reset")}
                >
                  {t("invite.reset")}
                </Button>
                <Button
                  variant="ghost"
                  className="justify-start text-danger"
                  icon={<Trash2 className="size-4" />}
                  onClick={() => ask("revoke")}
                >
                  {t("invite.revoke")}
                </Button>
              </div>
            </>
          )}
          {/* Who came by which link would tell a manager who a persona is. */}
          {manages(conversation.viewer?.role) && !isAnonymous(conversation) && (
            <InviteUses inviteId={invite.id} open={open} />
          )}
        </div>
      </Dialog>
      {share.sheets}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={asking === "reset" ? t("invite.resetTitle") : t("invite.revokeTitle")}
        description={asking === "reset" ? t("invite.resetBody") : t("invite.revokeBody")}
        confirmLabel={asking === "reset" ? t("invite.reset") : t("invite.revokeAction")}
        danger
        loading={end.isPending}
        onConfirm={() => end.mutate(asking)}
      />
    </>
  );
}

function InviteQr({ url }: { url: string }) {
  const { t } = useTranslation("chat");
  const [qr, setQr] = useState("");
  useEffect(() => {
    let cancelled = false;
    // Dark on white whatever the theme: that is what a camera reads.
    void QRCode.toDataURL(url, {
      margin: 1,
      width: 480,
      color: { dark: "#17122b", light: "#ffffff" },
    }).then((dataUrl) => {
      if (!cancelled) setQr(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [url]);
  return (
    <div className="sticker mx-auto grid size-56 place-items-center rounded-card bg-white p-3">
      {qr && <img src={qr} alt={t("invite.qrAlt")} className="size-full" />}
    </div>
  );
}

/** Who joined by an invite. */
function InviteUses({ inviteId, open }: { inviteId: string; open: boolean }) {
  const { t } = useTranslation("chat");
  const { conversation } = useConversationContext();
  const uses = useInfiniteQuery({
    ...groupInviteQueries.uses(inviteClient, conversation.id, inviteId),
    enabled: open,
  });
  const rows = uses.data?.pages.flatMap((page) => page.uses) ?? [];
  return (
    <section data-testid="invite-uses">
      <SectionTitle className="px-0">{t("invite.joined")}</SectionTitle>
      {uses.isPending ? (
        <RowsSkeleton />
      ) : uses.isLoadingError ? (
        <LoadFailed error={uses.error} retry={() => void uses.refetch()} />
      ) : rows.length === 0 ? (
        <p className="py-3 text-sm text-ink-soft">{t("invite.joinedNone")}</p>
      ) : (
        <ul className="flex flex-col gap-3 py-2">
          {rows.map((use) => (
            <li key={use.user?.id}>
              <UserRow user={use.user} size="sm" detail={dateTime(toMillis(use.joinedAt))} />
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={uses} />
    </section>
  );
}

/** Who asked to join by an invite and waits: let them in, or turn them away without a word. */
function RequestsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, who } = useConversationContext();
  const requests = useQuery({
    ...groupInviteQueries.requests(inviteClient, conversation.id),
    enabled: open,
  });
  const respond = useMutation({
    mutationFn: ({
      request,
      approve,
    }: {
      request: groupInvites.GroupJoinRequest;
      approve: boolean;
    }) =>
      inviteClient().respondToGroupJoinRequest({
        conversationId: conversation.id,
        userId: personId(request.user) ?? "",
        approve,
      }),
    onSuccess: (_answer, { request, approve }) =>
      toast.success(
        approve
          ? t("invite.approved", { name: nameOf({ user: who(request.user) }) })
          : t("invite.declined"),
      ),
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: chatKeys.joinRequests(conversation.id) }),
        queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) }),
      ]),
  });
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("invite.requests")}
      description={t("invite.requestsLead")}
      className={TALL}
    >
      {requests.isPending ? (
        <RowsSkeleton />
      ) : requests.isLoadingError ? (
        <LoadFailed error={requests.error} retry={() => void requests.refetch()} />
      ) : requests.data?.length ? (
        <ul className="flex flex-col gap-3" data-testid="join-requests">
          {requests.data.map((request) => {
            const name = nameOf({ user: who(request.user) });
            return (
              <li key={personId(request.user)}>
                <UserRow
                  user={who(request.user)}
                  detail={request.message ? dateTime(toMillis(request.createdAt)) : undefined}
                  note={
                    request.message ? (
                      <span className="whitespace-pre-wrap break-words text-sm">
                        {request.message}
                      </span>
                    ) : (
                      dateTime(toMillis(request.createdAt))
                    )
                  }
                >
                  <Button
                    size="icon"
                    variant="lime"
                    aria-label={t("invite.approve", { name })}
                    disabled={respond.isPending}
                    onClick={() => respond.mutate({ request, approve: true })}
                  >
                    <Check className="size-5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={t("invite.decline", { name })}
                    disabled={respond.isPending}
                    onClick={() => respond.mutate({ request, approve: false })}
                  >
                    <X className="size-5" />
                  </Button>
                </UserRow>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState emoji="🚪" title={t("invite.requestsNone")} />
      )}
    </Dialog>
  );
}

/** Who a manager removed: no invite lets them back in until a manager says so. */
function RemovedDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, who } = useConversationContext();
  const removed = useInfiniteQuery({
    ...groupInviteQueries.removed(inviteClient, conversation.id),
    enabled: open,
  });
  const allow = useMutation({
    mutationFn: (member: groupInvites.RemovedMember) =>
      inviteClient().allowRemovedMember({
        conversationId: conversation.id,
        userId: personId(member.user) ?? "",
      }),
    onSuccess: (_answer, member) =>
      toast.success(t("invite.allowed", { name: nameOf({ user: who(member.user) }) })),
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: chatKeys.removedMembers(conversation.id) }),
  });
  const rows = removed.data?.pages.flatMap((page) => page.members) ?? [];
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("invite.removed")}
      description={t("invite.removedLead")}
      className={TALL}
    >
      {removed.isPending ? (
        <RowsSkeleton />
      ) : removed.isLoadingError ? (
        <LoadFailed error={removed.error} retry={() => void removed.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState emoji="🕊️" title={t("invite.removedNone")} />
      ) : (
        <ul className="flex flex-col gap-4" data-testid="removed-members">
          {rows.map((member) => (
            <li key={personId(member.user)} className="flex flex-col gap-2">
              <UserRow user={who(member.user)} detail={dateTime(toMillis(member.removedAt))} />
              <Button
                size="sm"
                variant="secondary"
                className="self-start"
                disabled={allow.isPending}
                onClick={() => allow.mutate(member)}
              >
                {t("invite.allow")}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={removed} />
    </Dialog>
  );
}
