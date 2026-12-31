import type { chat } from "@tokuly/api";
import { REQUEST_ANSWERS } from "@tokuly/core/chat";
import { useTranslation } from "react-i18next";
import { Button, type ButtonProps } from "#/components/button";
import { useConversationActions } from "./actions";

/** The two buttons that answer a message request, in its row and in the talk itself. */
export function RequestAnswers({
  conversation,
  size,
  testID = "",
  onDeclined,
}: {
  conversation: chat.Conversation;
  size?: ButtonProps["size"];
  /** After each button's own: which row of a list it is in. */
  testID?: string;
  onDeclined?(): void;
}) {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  return REQUEST_ANSWERS.map(({ key, accept, label, look }) => (
    <Button
      key={key}
      testID={`request-${key}${testID}`}
      size={size}
      variant={look}
      onPress={() =>
        void actions.respond(conversation, accept).then((done) => done && !accept && onDeclined?.())
      }
    >
      {t(label)}
    </Button>
  ));
}
