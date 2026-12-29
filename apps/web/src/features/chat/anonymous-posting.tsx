import type { chat } from "@tokuly/api";
import { Hourglass } from "lucide-react";
import { useTranslation } from "#/lib/use-translation";
import { useCountdown } from "./pov";
import { useChatSentences } from "./preview";
import { playTime } from "./text";

/** Above the text field, for who waits between two messages. */
export function SlowModeLine({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { slowModeText } = useChatSentences();
  return (
    <p
      className="flex items-center gap-1 px-4 pt-2 text-xs font-bold text-ink-soft"
      data-testid="slow-mode"
    >
      <Hourglass className="size-3.5 shrink-0" />
      {t("anonymous.slowMode")} · {slowModeText(conversation.slowModeSeconds)}
    </p>
  );
}

/** Where the send button is, while the next message waits: how long still (nothing while the last one is on its way). */
export function SlowModeWait({ until }: { until: number | undefined }) {
  const { t } = useTranslation("chat");
  const left = playTime(Math.ceil(useCountdown(until ?? 0) / 1000));
  return (
    <button
      type="button"
      disabled
      aria-label={until === undefined ? t("composer.send") : t("anonymous.wait", { time: left })}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-3 text-xs font-black text-ink-soft tabular-nums"
      data-testid="slow-mode-wait"
    >
      {until === undefined ? <Hourglass className="size-5" /> : left}
    </button>
  );
}
