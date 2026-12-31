import type { chat } from "@tokuly/api";
import { type RequestStep, requestLine, requestSteps } from "@tokuly/core/chat";
import { Button, type ButtonProps } from "#/components/ui/button";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";

/** What a message request offers (its answers, or taking it back), in its row and in the talk itself. */
export function RequestSteps({
  conversation,
  size,
  onStep,
  onGone,
}: {
  conversation: chat.Conversation;
  size?: ButtonProps["size"];
  /** Where a list answers itself, to keep the row (`useDecided`). */
  onStep?(step: RequestStep): void;
  /** After the one that takes the talk out of the lists. */
  onGone?(): void;
}) {
  const { t } = useTranslation("chat");
  const actions = useConversationActions();
  return requestSteps(conversation).map(({ key, label, look, leaves }) => (
    <Button
      key={key}
      size={size}
      variant={look}
      className="shrink-0"
      data-testid={`request-${key}`}
      onClick={() =>
        onStep
          ? onStep(key)
          : void actions.respond(conversation, key).then((done) => done && leaves && onGone?.())
      }
    >
      {t(label)}
    </Button>
  ));
}

/** In a talk whose other side has not accepted yet: how much may still be written, and taking it back. */
export function RequestWaits({
  conversation,
  onGone,
}: {
  conversation: chat.Conversation;
  onGone(): void;
}) {
  const { t } = useTranslation("chat");
  const line = requestLine(conversation);
  if (!line) return null;
  return (
    // As tall as the button from the start: it comes with the first message.
    <div className="flex min-h-13 items-center gap-3 px-4 pt-2">
      <p className="min-w-0 flex-1 text-xs font-bold text-ink-soft">
        {t(line.key, { count: line.left })}
      </p>
      <RequestSteps conversation={conversation} size="sm" onGone={onGone} />
    </div>
  );
}
