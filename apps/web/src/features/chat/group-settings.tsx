import { chat } from "@tokuly/api";
import { hasRooms } from "@tokuly/core/chat";
import { OWNERS_SWITCHES } from "@tokuly/core/chat/group-form";
import { Heading } from "#/components/ui/block";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";

/** How a group is run, for its owner: the switches of the form it was made with. */
export function GroupSettings({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  if (!hasRooms(conversation) || conversation.viewer?.role !== chat.MemberRole.OWNER) return null;
  return (
    <section data-testid="group-settings">
      <Heading level={4} className="pt-3 pb-1">
        {t("group.settings")}
      </Heading>
      <div className="-mx-3">
        {OWNERS_SWITCHES.map(({ key, label, hint }) => (
          <SwitchRow
            key={key}
            label={t(label)}
            hint={t(hint)}
            checked={conversation[key]}
            onChange={(on) => void actions.updateGroup(conversation, { [key]: on })}
          />
        ))}
      </div>
    </section>
  );
}
