import type { chat } from "@tokuly/api";
import { REQUEST_ANSWERS } from "@tokuly/core/chat";
import { Button, type ButtonProps } from "#/components/ui/button";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";

/** The two buttons that answer a message request, in its row and in the talk itself. */
export function RequestAnswers({
  conversation,
  size,
  onDeclined,
}: {
  conversation: chat.Conversation;
  size?: ButtonProps["size"];
  onDeclined?(): void;
}) {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  return REQUEST_ANSWERS.map(({ key, accept, label, look }) => (
    <Button
      key={key}
      size={size}
      variant={look}
      onClick={() =>
        void actions.respond(conversation, accept).then((done) => done && !accept && onDeclined?.())
      }
    >
      {t(label)}
    </Button>
  ));
}
