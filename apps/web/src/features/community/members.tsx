import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { community, fromDate } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import {
  BAN_DEFAULT,
  BAN_LENGTHS,
  communityKeys,
  dropMember,
  type MemberAction,
  memberActions,
  memberTimeoutMs,
  ROLE_KEYS,
  refreshMembership,
  storeCommunity,
  storeMember,
  TIMEOUT_DEFAULT,
  TIMEOUTS,
} from "@tokuly/core/community";
import {
  Ban,
  Clock,
  Crown,
  MessageCircle,
  MoreHorizontal,
  Search,
  Shield,
  TimerOff,
  User,
  UserMinus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { nameOf, UserRow } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { TextField } from "#/components/ui/field";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { openDirectChat } from "#/features/chat";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { communityClient, moderationClient, NS, useMembers } from "./api";
import { ReasonDialog } from "./mod-dialogs";
import { RoleChip, useDurationLabel, useWhen } from "./parts";

const R = community.MemberRole;

const ROLE_FILTERS = [R.UNSPECIFIED, R.OWNER, R.ADMIN, R.MODERATOR, R.MEMBER] as const;

/** The member directory: staff first, searchable; the staff's actions on each member. */
export function MembersTab({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<community.MemberRole>(R.UNSPECIFIED);
  // Search a moment after typing stops.
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(text.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [text]);
  const members = useMembers(c.id, query, role);

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <TextField
          className="min-w-0 flex-1"
          aria-label={t("members.search")}
          placeholder={t("members.search")}
          value={text}
          maxLength={64}
          onChange={(event) => setText(event.target.value)}
          trailing={<Search className="mr-2.5 size-5 text-ink-faint" />}
        />
        <SelectField
          className="sm:w-44"
          value={String(role)}
          onChange={(next) => setRole(Number(next))}
          options={ROLE_FILTERS.map((value) => ({
            value: String(value),
            label: value === R.UNSPECIFIED ? t("members.everyone") : t(`role.${ROLE_KEYS[value]}`),
          }))}
        />
      </div>
      <div className="mt-3 rounded-card bg-surface p-1.5">
        {members.isPending ? (
          <Skeleton className="h-14" />
        ) : members.isError ? (
          <LoadFailed error={members.error} retry={() => void members.refetch()} namespace={NS} />
        ) : members.items?.length === 0 ? (
          <EmptyState emoji="🔍" title={t("members.none")} />
        ) : (
          <>
            {members.items?.map((member) => (
              <MemberRow key={member.user?.id} community={c} member={member} />
            ))}
            <LoadMore query={members} />
          </>
        )}
      </div>
    </div>
  );
}

function MemberRow({
  community: c,
  member,
}: {
  community: community.Community;
  member: community.Member;
}) {
  const { t } = useTranslation(NS);
  const when = useWhen();
  const durationLabel = useDurationLabel();
  const me = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = member.user;
  const userId = user?.id ?? "";
  const [dialog, setDialog] = useState<"remove" | "ban" | "timeout" | "transfer" | null>(null);
  const [seconds, setSeconds] = useState<number>(TIMEOUT_DEFAULT);
  const timeoutMs = memberTimeoutMs(member, Date.now());
  const timedOut = timeoutMs > 0;

  const store = (next: community.Member | undefined) => {
    setDialog(null);
    if (next) storeMember(queryClient, c.id, next);
  };
  const drop = () => {
    setDialog(null);
    dropMember(queryClient, c.id, userId);
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));
  const setRole = useMutation({
    mutationFn: (role: community.MemberRole) =>
      communityClient().setMemberRole({ communityId: c.id, userId, role }),
    onSuccess: ({ member: next }) => {
      store(next);
      toast.success(
        t("members.roleDone", {
          name: nameOf({ user }),
          role: t(`role.${ROLE_KEYS[next?.role ?? R.MEMBER]}`),
        }),
      );
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (reason: string) =>
      moderationClient().removeMember({ communityId: c.id, userId, reason }),
    onSuccess: () => {
      drop();
      toast(t("members.removeDone", { name: nameOf({ user }) }));
    },
    onError,
  });
  const ban = useMutation({
    mutationFn: (reason: string) =>
      moderationClient().banMember({
        communityId: c.id,
        userId,
        reason,
        expiresAt: seconds > 0 ? fromDate(new Date(Date.now() + seconds * 1000)) : undefined,
      }),
    onSuccess: () => {
      drop();
      void queryClient.invalidateQueries({ queryKey: communityKeys.bans(c.id) });
      toast(t("members.banDone", { name: nameOf({ user }) }));
    },
    onError,
  });
  const timeout = useMutation({
    mutationFn: (reason: string) =>
      moderationClient().timeoutMember({
        communityId: c.id,
        userId,
        durationSeconds: seconds,
        reason,
      }),
    onSuccess: ({ member: next }) => {
      store(next);
      toast(t("members.timeoutDone", { name: nameOf({ user }) }));
    },
    onError,
  });
  const clearTimeout = useMutation({
    mutationFn: () => moderationClient().clearTimeout({ communityId: c.id, userId }),
    onSuccess: ({ member: next }) => {
      store(next);
      toast(t("members.timeoutCleared", { name: nameOf({ user }) }));
    },
    onError,
  });
  const transfer = useMutation({
    mutationFn: () => communityClient().transferOwnership({ communityId: c.id, userId }),
    onSuccess: ({ community: next }) => {
      if (next) storeCommunity(queryClient, next);
      setDialog(null);
      refreshMembership(queryClient, c.id);
      toast.success(t("members.transferDone", { name: nameOf({ user }) }));
    },
    onError,
  });

  const actions: MenuAction[] = [
    {
      label: t("members.profile"),
      icon: <User />,
      onSelect: () => user && void navigate({ to: "/u/$handle", params: { handle: user.handle } }),
    },
  ];
  if (messageTo(user, member.reach, "web"))
    actions.push({
      label: t("members.message"),
      icon: <MessageCircle />,
      onSelect: () => void openDirectChat(userId),
    });
  const entry = (action: MemberAction): MenuAction => {
    switch (action.kind) {
      case "role":
        return {
          label: t("members.makeRole", { role: t(`role.${ROLE_KEYS[action.role]}`) }),
          icon: <Shield />,
          onSelect: () => setRole.mutate(action.role),
        };
      case "transfer":
        return {
          label: t("members.transfer"),
          icon: <Crown />,
          onSelect: () => setDialog("transfer"),
        };
      case "clearTimeout":
        return {
          label: t("members.clearTimeout"),
          icon: <TimerOff />,
          onSelect: () => clearTimeout.mutate(),
        };
      case "timeout":
        return {
          label: t("members.timeout"),
          icon: <Clock />,
          onSelect: () => {
            setSeconds(TIMEOUT_DEFAULT);
            setDialog("timeout");
          },
        };
      case "remove":
        return {
          label: t("members.remove"),
          icon: <UserMinus />,
          danger: true,
          onSelect: () => setDialog("remove"),
        };
      case "ban":
        return {
          label: t("members.ban"),
          icon: <Ban />,
          danger: true,
          onSelect: () => {
            setSeconds(BAN_DEFAULT);
            setDialog("ban");
          },
        };
    }
  };
  actions.push(...memberActions(c, member, me?.user?.id, Date.now()).map(entry));

  const name = nameOf({ user });
  return (
    <>
      <UserRow
        user={user}
        className="rounded-2xl px-3 py-2.5"
        badges={
          <>
            <RoleChip role={member.role} />
            {timedOut && (
              <Chip className="bg-sun text-[#17122b]">
                <Clock className="size-3" />
                {t("members.timedOut")}
              </Chip>
            )}
          </>
        }
        hideHandle={timedOut}
        detail={
          timedOut
            ? t("members.timedOutUntil", { time: when(timeoutMs) }) +
              (member.timeoutReason ? ` · ${member.timeoutReason}` : "")
            : undefined
        }
      >
        <Menu
          title={name}
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={t("members.more", { name })}>
              <MoreHorizontal className="size-5" />
            </Button>
          }
          actions={actions}
        />
      </UserRow>
      <ReasonDialog
        open={dialog === "remove"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t("members.removeTitle", { name })}
        description={t("members.removeBody")}
        confirmLabel={t("members.remove")}
        loading={remove.isPending}
        onConfirm={(reason) => remove.mutate(reason)}
      />
      <ReasonDialog
        open={dialog === "ban"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t("members.banTitle", { name })}
        description={t("members.banBody")}
        confirmLabel={t("members.ban")}
        required
        loading={ban.isPending}
        onConfirm={(reason) => ban.mutate(reason)}
      >
        <SelectField
          label={t("members.length")}
          value={String(seconds)}
          onChange={(next) => setSeconds(Number(next))}
          options={BAN_LENGTHS.map((value) => ({
            value: String(value),
            label: durationLabel(value),
          }))}
        />
      </ReasonDialog>
      <ReasonDialog
        open={dialog === "timeout"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t("members.timeoutTitle", { name })}
        description={t("members.timeoutBody")}
        confirmLabel={t("members.timeout")}
        danger={false}
        loading={timeout.isPending}
        onConfirm={(reason) => timeout.mutate(reason)}
      >
        <SelectField
          label={t("members.length")}
          value={String(seconds)}
          onChange={(next) => setSeconds(Number(next))}
          options={TIMEOUTS.map((value) => ({ value: String(value), label: durationLabel(value) }))}
        />
      </ReasonDialog>
      <ConfirmDialog
        open={dialog === "transfer"}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t("members.transferTitle", { name })}
        description={t("members.transferBody")}
        confirmLabel={t("members.transfer")}
        danger
        loading={transfer.isPending}
        onConfirm={() => transfer.mutate()}
      />
    </>
  );
}
