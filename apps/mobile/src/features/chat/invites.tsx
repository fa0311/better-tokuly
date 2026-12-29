import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import {
  canAdd,
  canInvite,
  chatKeys,
  groupInviteQueries,
  groupInviteSubject,
  groupLinks,
  isAnonymous,
  manages,
  memberLimitOf,
  personId,
  putAnswer,
} from "@tokuly/core/chat";
import { membersCanInviteWords } from "@tokuly/core/chat/group-form";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SwitchRow } from "#/components/form-rows";
import { toast } from "#/components/toast";
import type { InviteRoom } from "#/features/invites/room";
import { InviteSheet, type InviteView } from "#/features/invites/sheet";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { conversationClient, inviteClient, useCapabilities } from "./data";
import { useMembers } from "./members";
import { afterMembersChanged } from "./secret/talk";

/**
 * A group as a room to invite to (`#/features/invites`), as on the web: its links for whoever may
 * make them, and friends, who are in at once or, where the group asks first, are asked. In an anonymous group nobody can add somebody else,
 * so friends are sent its link. `open` shows the sheet at one of its parts; render `sheet` once.
 */
export function useGroupInvites(conversation: chat.Conversation) {
  const { t } = useTranslation(["chat", "spaces"]);
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const me = useMe()?.user?.id;
  const [at, setAt] = useState<InviteView>();
  const listed = useMembers(conversation.id, at === "invite" && !isAnonymous(conversation));
  // Who is asked already is not asked twice.
  const asked = useQuery({
    ...groupInviteQueries.invited(inviteClient, conversation.id),
    enabled: at === "invite" && conversation.asksFirst,
  });
  const links = canInvite(conversation) ? groupLinks(inviteClient, conversation) : undefined;
  const room: InviteRoom = {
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
              if (me) afterMembersChanged(conversation, me);
              void queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });
              void queryClient.invalidateQueries({ queryKey: chatKeys.invited(conversation.id) });
              return added.length + invitedCount;
            },
          }
        : undefined,
    settings: manages(conversation.viewer?.role) && <WhoComesIn conversation={conversation} />,
  };
  return {
    open: setAt,
    sheet: <InviteSheet room={room} at={at} onClose={() => setAt(undefined)} />,
  };
}

/** Who may make links, and whether whoever comes by one waits to be let in. */
function WhoComesIn({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const change = useMutation({
    mutationFn: (settings: { joinApproval?: boolean; membersCanInvite?: boolean }) =>
      putAnswer(queryClient, conversation.id, () =>
        conversationClient().updateGroup({ conversationId: conversation.id, ...settings }),
      ),
    // Turning the members' links off ends those there are.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatKeys.invites(conversation.id) }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
  });
  const asked = change.isPending ? change.variables : undefined;
  return (
    <>
      <SwitchRow
        testID="invites-approval"
        label={t("invite.approval")}
        hint={t("invite.approvalHint")}
        value={asked?.joinApproval ?? conversation.joinApproval}
        disabled={change.isPending}
        onChange={(joinApproval) => change.mutate({ joinApproval })}
      />
      {!isAnonymous(conversation) && (
        <SwitchRow
          testID="invites-members-can"
          label={t(membersCanInviteWords(conversation.asksFirst).label)}
          hint={t("invite.membersCanHint")}
          value={asked?.membersCanInvite ?? conversation.membersCanInvite}
          disabled={change.isPending}
          onChange={(membersCanInvite) => change.mutate({ membersCanInvite })}
        />
      )}
    </>
  );
}
