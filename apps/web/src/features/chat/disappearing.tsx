import type { chat } from "@tokuly/api";
import { canSetDisappearing, disappearingTimes, isSecret } from "@tokuly/core/chat";
import { Timer } from "lucide-react";
import { SelectField } from "#/components/ui/select";
import { useTranslation } from "#/lib/use-translation";
import { useConversationActions } from "./actions";
import { useChatSentences } from "./preview";

/** Beside the conversation's name while its messages disappear. */
export function DisappearingMark({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { disappearingTimeText } = useChatSentences();
  const seconds = conversation.disappearAfterSeconds;
  if (seconds === 0) return null;
  return (
    <Timer
      className="size-3.5 shrink-0 text-ink-soft"
      role="img"
      aria-label={t("disappearing.badge", { time: disappearingTimeText(seconds) })}
      data-testid="disappearing-mark"
    />
  );
}

/**
 * How long messages stay in the conversation: a choice for who may set it,
 * the time as it is for the other members.
 */
export function DisappearingField({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { disappearingTimeText } = useChatSentences();
  const actions = useConversationActions();
  const seconds = conversation.disappearAfterSeconds;
  if (isSecret(conversation)) return null;
  if (!canSetDisappearing(conversation))
    return seconds === 0 ? null : (
      <section data-testid="disappearing-time">
        <p className="px-1 text-sm font-bold">{t("disappearing.title")}</p>
        <p className="px-1 pt-1.5 font-bold">{disappearingTimeText(seconds)}</p>
        <p className="px-1 pt-1.5 text-sm text-ink-soft">{t("disappearing.managersOnly")}</p>
      </section>
    );
  const offered = disappearingTimes(conversation);
  const times = offered.includes(seconds) ? offered : [...offered, seconds];
  return (
    <SelectField
      label={t("disappearing.title")}
      hint={
        <>
          {t("disappearing.lead")}
          <br />
          {t("disappearing.caution")}
        </>
      }
      value={String(seconds)}
      onChange={(next) => void actions.setDisappearing(conversation, Number(next))}
      options={times.map((time) => ({ value: String(time), label: disappearingTimeText(time) }))}
    />
  );
}
