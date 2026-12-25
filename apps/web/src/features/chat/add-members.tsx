import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { personId } from "@tokuly/core/chat";
import { groupMembersRule } from "@tokuly/core/chat/rules";
import { toast } from "sonner";
import { Dialog } from "#/components/ui/dialog";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { useTranslation } from "#/lib/use-translation";
import { chatKeys, conversationClient } from "./api";
import { useConversationContext } from "./conversation-context";
import { putAnswer } from "./conversations";
import { FriendPicker } from "./friend-picker";
import { useMembers } from "./members";

/** Which field a refusal of the server belongs under. */
const ADD_FIELD_OF_REASON = { NO_MEMBERS: "users", TOO_MANY_MEMBERS: "users" } as const;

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
  const { conversation, capabilities } = useConversationContext();
  const members = useMembers(conversation.id, open);
  const memberIds =
    members.data?.pages.flatMap((page) =>
      page.members.flatMap(({ user }) => personId(user) ?? []),
    ) ?? [];
  const room = capabilities.maxGroupMembers - conversation.memberCount;
  const form = useAppForm({
    defaultValues: { users: [] as common.UserSummary[] },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await putAnswer(queryClient, conversation.id, () =>
          conversationClient().addMembers({
            conversationId: conversation.id,
            userIds: value.users.map((user) => user.id),
          }),
        );
        toast.success(t("toast.membersAdded", { count: response.added.length }));
        formApi.reset();
        void queryClient.invalidateQueries({ queryKey: chatKeys.members(conversation.id) });
        onOpenChange(false);
      } catch (refusal) {
        const error = refuseFields(formApi, refusal, ADD_FIELD_OF_REASON, "chat");
        if (error) toast.error(error);
      }
    },
  });
  const count = useStore(form.store, (state) => state.values.users.length);

  return (
    <form.AppForm>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("members.addTitle")}
        description={t("members.addLead")}
        className="sm:h-[min(40rem,calc(100dvh-4rem))]"
        footer={
          <form.SubmitButton form="chat-add-members-form">
            {t("members.addConfirm", { count })}
          </form.SubmitButton>
        }
      >
        <form.Form id="chat-add-members-form">
          <form.AppField
            name="users"
            validators={{ onChange: groupMembersRule<common.UserSummary>(room) }}
          >
            {(field) => (
              <>
                <field.Control>
                  {(users: common.UserSummary[], change) => (
                    <FriendPicker
                      selected={users}
                      onChange={change}
                      excludeIds={memberIds}
                      limit={room}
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
