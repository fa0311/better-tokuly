import { chat } from "@tokuly/api";
import { hasRooms } from "@tokuly/core/chat";
import { OWNERS_SWITCHES } from "@tokuly/core/chat/group-form";
import { useTranslation } from "react-i18next";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { useConversationActions } from "./actions";

/** How a group is run, for its owner: the switches of the form it was made with. */
export function GroupSettings({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  if (!hasRooms(conversation) || conversation.viewer?.role !== chat.MemberRole.OWNER) return null;
  return (
    <Section title={t("group.settings")}>
      {OWNERS_SWITCHES.map(({ key, label, hint }) => (
        <SwitchRow
          key={key}
          testID={`group-switch-${key}`}
          label={t(label)}
          hint={t(hint)}
          value={conversation[key]}
          onChange={(on) => void actions.updateGroup(conversation, { [key]: on })}
        />
      ))}
    </Section>
  );
}
