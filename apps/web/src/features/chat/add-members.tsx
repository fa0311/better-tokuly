import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { memberLimitOf, personId } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { groupMembersRule, MEMBERS_FIELD_OF_REASON } from "@tokuly/core/chat/rules";
import { toast } from "sonner";
import { PeoplePicker } from "#/components/people-picker";
import { Dialog } from "#/components/ui/dialog";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { chatKeys, conversationClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { putAnswer } from "./conversations";
import { useMembers } from "./members";
import { afterMembersChanged } from "./secret/talk";

/** Asking friends into the open group, from wherever that is offered. */
export function AddMembersDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, me, capabilities } = useConversationContext();
  const listed = useMembers(conversation.id, open);
  const memberIds =
    listed.data?.pages.flatMap((page) =>
      page.members.flatMap(({ user }) => personId(user) ?? []),
    ) ?? [];
  const room = memberLimitOf(conversation, capabilities) - conversation.memberCount;
  const form = useAppForm({
    defaultValues: { members: [] as common.UserSummary[] },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await putAnswer(queryClient, conversation.id, () =>
          conversationClient().addMembers({
            conversationId: conversation.id,
            userIds: value.members.map((user) => user.id),
          }),
        );
        say(CHAT_ANSWERS, "toast.membersAdded", { count: response.added.length });
        formApi.reset();
        afterMembersChanged(conversation, me.id);
        void queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });
        onOpenChange(false);
      } catch (refusal) {
        const error = refuseFields(formApi, refusal, MEMBERS_FIELD_OF_REASON, "chat");
        if (error) toast.error(error);
      }
    },
  });
  const count = useStore(form.store, (state) => state.values.members.length);

  return (
    <form.AppForm>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("members.addTitle")}
        description={t("members.addLead")}
        className="h-[85dvh] sm:h-[min(40rem,calc(100dvh-4rem))]"
        footer={
          <form.SubmitButton form="chat-add-members-form">
            {t("members.addConfirm", { count })}
          </form.SubmitButton>
        }
      >
        <form.Form id="chat-add-members-form">
          <form.AppField
            name="members"
            validators={{ onChange: groupMembersRule<common.UserSummary>(room) }}
          >
            {(field) => (
              <>
                <field.Control>
                  {(users: common.UserSummary[], change) => (
                    <PeoplePicker
                      picked={users}
                      onChange={change}
                      taken={memberIds}
                      limit={room}
                      empty="groupPeople"
                    />
                  )}
                </field.Control>
                <field.Errors namespace="chat" />
              </>
            )}
          </form.AppField>
        </form.Form>
      </Dialog>
    </form.AppForm>
  );
}
