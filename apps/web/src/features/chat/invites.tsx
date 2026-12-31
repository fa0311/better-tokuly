import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type groupInvites, toMillis } from "@tokuly/api";
import {
  canAdd,
  canInvite,
  groupInviteQueries,
  groupInviteSubject,
  groupLinks,
  isAnonymous,
  manages,
  memberLimitOf,
  personId,
} from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { membersCanInviteWords } from "@tokuly/core/chat/group-form";
import { Check, Link2, UserRoundCheck, UserRoundX, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { UserRow, useNameOf } from "#/components/identity";
import { CountBadge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { type InviteRoom, LinksDialog } from "#/features/invites";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { chatKeys, conversationClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { putAnswer } from "./conversations";
import { errorMessage } from "./errors";
import { inviteClient } from "./invite-client";
import { useMembers } from "./members";
import { afterMembersChanged } from "./secret/talk";
import { useChatTimes } from "./text";

type Opened = "invites" | "requests" | "removed";

/** The dialogs are as tall whatever is in them: a list that arrives moves nothing. */
const TALL = "h-[85dvh] sm:h-[min(44rem,calc(100dvh-4rem))]";

/**
 * The open group as a room to invite to (`#/features/invites`): its links for whoever may make them,
 * and friends, who are in at once or, where the group asks first, are asked. In an anonymous group nobody can add somebody else, so friends
 * are sent its link.
 */
export function useGroupRoom({ friends }: { friends: boolean }): InviteRoom {
  const { t } = useTranslation(["chat", "spaces"]);
  const queryClient = useQueryClient();
  const { conversation, me, capabilities } = useConversationContext();
  const listed = useMembers(conversation.id, friends);
  // Who is asked already is not asked twice.
  const asked = useQuery({
    ...groupInviteQueries.invited(inviteClient, conversation.id),
    enabled: friends && conversation.asksFirst,
  });
  const links = canInvite(conversation) ? groupLinks(inviteClient, conversation) : undefined;
  return {
    name: conversation.name,
    lead: links && t("invite.lead"),
    namespace: "chat",
    links,
    subjectOf: ({ code }) => groupInviteSubject(code),
    friends: isAnonymous(conversation)
      ? "byLink"
      : canAdd(conversation)
        ? {
            adds: !conversation.asksFirst,
            lead: conversation.asksFirst ? t("spaces:hangout.inviteBody") : undefined,
            taken: [
              ...(listed.data?.pages.flatMap(({ members }) =>
                members.flatMap(({ user }) => personId(user) ?? []),
              ) ?? []),
              ...(asked.data?.flatMap(({ user }) => user?.id ?? []) ?? []),
            ],
            limit: memberLimitOf(conversation, capabilities) - conversation.memberCount,
            invite: async (userIds) => {
              const { added, invitedCount } = await putAnswer(queryClient, conversation.id, () =>
                conversationClient().addMembers({ conversationId: conversation.id, userIds }),
              );
              afterMembersChanged(conversation, me.id);
              void queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });
              void queryClient.invalidateQueries({ queryKey: chatKeys.invited(conversation.id) });
              return added.length + invitedCount;
            },
          }
        : undefined,
    settings: manages(conversation.viewer?.role) && <WhoComesIn />,
  };
}

/** Who may make links, and whether whoever comes by one waits to be let in. */
function WhoComesIn() {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation } = useConversationContext();
  const change = useMutation({
    mutationFn: (settings: { joinApproval?: boolean; membersCanInvite?: boolean }) =>
      putAnswer(queryClient, conversation.id, () =>
        conversationClient().updateGroup({ conversationId: conversation.id, ...settings }),
      ),
    // Turning the members' links off ends those there are.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.invites(conversation.id) }),
    onError: (error) => toast.error(errorMessage(error)),
  });
  const asked = change.isPending ? change.variables : undefined;
  return (
    <>
      <SwitchRow
        label={t("invite.approval")}
        hint={t("invite.approvalHint")}
        checked={asked?.joinApproval ?? conversation.joinApproval}
        disabled={change.isPending}
        onChange={(joinApproval) => change.mutate({ joinApproval })}
      />
      {!isAnonymous(conversation) && (
        <SwitchRow
          label={t(membersCanInviteWords(conversation.asksFirst).label)}
          hint={t("invite.membersCanHint")}
          checked={asked?.membersCanInvite ?? conversation.membersCanInvite}
          disabled={change.isPending}
          onChange={(membersCanInvite) => change.mutate({ membersCanInvite })}
        />
      )}
    </>
  );
}

/**
 * How people come into a group without a friend in it, as rows of its info panel: the invite
 * links for whoever may make them; who waits to be let in and who was removed, for its managers.
 */
export function GroupDoor() {
  const { t } = useTranslation(["chat", "invites"]);
  const { conversation } = useConversationContext();
  const [opened, setOpened] = useState<Opened>();
  const managing = manages(conversation.viewer?.role);
  const requests = useQuery({
    ...groupInviteQueries.requests(inviteClient, conversation.id),
    enabled: managing,
  });
  const room = useGroupRoom({ friends: false });
  if (!canInvite(conversation)) return null;
  const close = (open: boolean) => !open && setOpened(undefined);
  return (
    <section className="-mx-3" data-testid="group-door">
      <Row
        leading={<Link2 className="size-5 shrink-0" />}
        title={t("invites:link.title")}
        leads
        onClick={() => setOpened("invites")}
      />
      {managing && (
        <>
          <Row
            leading={<UserRoundCheck className="size-5 shrink-0" />}
            title={t("invite.requests")}
            trailing={<CountBadge count={requests.data?.length ?? 0} className="border-0" />}
            leads
            onClick={() => setOpened("requests")}
          />
          <Row
            leading={<UserRoundX className="size-5 shrink-0" />}
            title={t("invite.removed")}
            leads
            onClick={() => setOpened("removed")}
          />
        </>
      )}
      <LinksDialog room={room} open={opened === "invites"} onOpenChange={close} />
      <RequestsDialog open={opened === "requests"} onOpenChange={close} />
      <RemovedDialog open={opened === "removed"} onOpenChange={close} />
    </section>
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
  const { dateTime } = useChatTimes();
  const queryClient = useQueryClient();
  const { conversation, who } = useConversationContext();
  const requests = useQuery({
    ...groupInviteQueries.requests(inviteClient, conversation.id),
    enabled: open,
  });
  const asking = useDecided(
    requests.data ?? [],
    ({ user, createdAt }) => `${personId(user)}:${toMillis(createdAt)}`,
    // Opened again, it is another look.
    String(open),
  );
  const respond = useMutation({
    mutationFn: ({
      request,
      approve,
    }: {
      request: groupInvites.GroupJoinRequest;
      approve: boolean;
    }) =>
      asking.hold(
        inviteClient().respondToGroupJoinRequest({
          conversationId: conversation.id,
          userId: personId(request.user) ?? "",
          approve,
        }),
        request,
      ),
    onSuccess: (_answer, { request, approve }) => {
      asking.decide(request, t(approve ? "invite.letIn" : "invite.turnedAway"));
      say(CHAT_ANSWERS, approve ? "invite.approved" : "invite.declined", {
        name: nameOf({ user: who(request.user) }),
      });
    },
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
      {notRead(requests) ? (
        <NotRead query={requests} loading={<RowsSkeleton />} />
      ) : asking.rows.length ? (
        <ul className="flex flex-col gap-3" data-testid="join-requests">
          {asking.rows.map((request) => {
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
                  <DecisionPlace said={asking.saidOf(request)} className="text-sm">
                    <span className="flex gap-3">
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
                    </span>
                  </DecisionPlace>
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
  const { dateTime } = useChatTimes();
  const queryClient = useQueryClient();
  const { conversation, who } = useConversationContext();
  const removed = useInfiniteQuery({
    ...groupInviteQueries.removed(inviteClient, conversation.id),
    enabled: open,
  });
  const members = useDecided(
    removed.data?.pages.flatMap((page) => page.members) ?? [],
    ({ user, removedAt }) => `${personId(user)}:${toMillis(removedAt)}`,
    // Opened again, it is another look.
    String(open),
  );
  const allow = useMutation({
    mutationFn: (member: groupInvites.RemovedMember) =>
      members.hold(
        inviteClient().allowRemovedMember({
          conversationId: conversation.id,
          userId: personId(member.user) ?? "",
        }),
        member,
      ),
    onSuccess: (_answer, member) => {
      members.decide(member, t("invite.letBackIn"));
      say(CHAT_ANSWERS, "invite.allowed", { name: nameOf({ user: who(member.user) }) });
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: chatKeys.removedMembers(conversation.id) }),
  });
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("invite.removed")}
      description={t("invite.removedLead")}
      className={TALL}
    >
      {notRead(removed) ? (
        <NotRead query={removed} loading={<RowsSkeleton />} />
      ) : members.rows.length === 0 ? (
        <EmptyState emoji="🕊️" title={t("invite.removedNone")} />
      ) : (
        <ul className="flex flex-col gap-4" data-testid="removed-members">
          {members.rows.map((member) => (
            <li key={personId(member.user)} className="flex flex-col gap-2">
              <UserRow user={who(member.user)} detail={dateTime(toMillis(member.removedAt))} />
              <DecisionPlace said={members.saidOf(member)} className="text-sm">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={allow.isPending}
                  onClick={() => allow.mutate(member)}
                >
                  {t("invite.allow")}
                </Button>
              </DecisionPlace>
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={removed} />
    </Dialog>
  );
}
