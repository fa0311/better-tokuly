import { useQueryClient } from "@tanstack/react-query";
import type { chat, common } from "@tokuly/api";
import { chatKeys, memberLimitOf, personId, putAnswer } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { groupMembersRule } from "@tokuly/core/chat/rules";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import * as v from "valibot";
import { PeoplePickerSheet } from "#/components/people-picker";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage, reasonText } from "#/lib/errors";
import { say } from "#/lib/say";
import { conversationClient, useCapabilities } from "./data";
import { useMembers } from "./members";
import { afterMembersChanged } from "./secret/talk";

/** Asking friends into a group, from wherever that is offered; render `sheet` once. */
export function useAddMembers(conversation: chat.Conversation): { open(): void; sheet: ReactNode } {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const me = useMe()?.user?.id;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const members = useMembers(conversation.id, open);
  const memberIds =
    members.data?.pages.flatMap((page) =>
      page.members.flatMap(({ user }) => personId(user) ?? []),
    ) ?? [];
  const room = memberLimitOf(conversation, capabilities) - conversation.memberCount;
  const add = async (users: common.UserSummary[]) => {
    const checked = v.safeParse(groupMembersRule<common.UserSummary>(room), users);
    if (!checked.success) {
      const reason = reasonText(checked.issues[0].message, { namespace: "chat" });
      if (reason) toast.error(reason);
      return;
    }
    setBusy(true);
    try {
      const answer = await asAccount(() =>
        putAnswer(queryClient, conversation.id, () =>
          conversationClient().addMembers({
            conversationId: conversation.id,
            userIds: users.map((user) => user.id),
          }),
        ),
      );
      if (!answer) return;
      if (me) afterMembersChanged(conversation, me);
      say(CHAT_ANSWERS, "toast.membersAdded", { count: answer.added.length });
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setBusy(false);
    }
  };

  return {
    open: () => setOpen(true),
    sheet: (
      <PeoplePickerSheet
        visible={open}
        testID="members-picker"
        title={t("members.addTitle")}
        description={t("members.addLead")}
        taken={memberIds}
        limit={room}
        loading={busy}
        confirmLabel={t("members.addTitle")}
        onConfirm={(users) => void add(users)}
        onClose={() => setOpen(false)}
      />
    ),
  };
}
