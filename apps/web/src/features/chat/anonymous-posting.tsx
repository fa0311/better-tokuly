import type { chat, common } from "@tokuly/api";
import { groupAsSender, type Shown } from "@tokuly/core/chat";
import { Check, ChevronDown, Hourglass } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Menu } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";
import { useCountdown } from "./pov";
import { slowModeText } from "./preview";
import { playTime } from "./text";

/** Above the text field, for a manager of an anonymous group: who the next message is from. */
export function PostAsChoice({
  conversation,
  me,
  asGroup,
  onChange,
}: {
  conversation: chat.Conversation;
  me: Shown;
  asGroup: boolean;
  onChange(asGroup: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const group = groupAsSender(conversation);
  const shown = asGroup ? group : me;
  const entry = (user: common.UserSummary, forGroup: boolean) => ({
    id: forGroup ? "group" : "persona",
    label: t("anonymous.postAs", { name: nameOf({ user }) }),
    icon: asGroup === forGroup ? <Check /> : <Avatar user={user} size="xs" />,
    onSelect: () => onChange(forGroup),
  });
  return (
    <div className="flex px-3 pt-2">
      <Menu
        title={t("anonymous.postAsChange")}
        align="start"
        actions={[entry(me, false), entry(group, true)]}
        trigger={
          <button
            type="button"
            title={t("anonymous.postAsChange")}
            className="flex min-h-9 max-w-full items-center gap-1.5 rounded-full bg-surface-2 py-1 pr-2.5 pl-1.5 text-xs font-bold hover:bg-surface-3"
            data-testid="post-as"
          >
            <Avatar user={shown} size="xs" />
            <span className="truncate">
              {t("anonymous.postAs", { name: nameOf({ user: shown }) })}
            </span>
            <ChevronDown className="size-3.5 shrink-0" />
          </button>
        }
      />
    </div>
  );
}

/** Above the text field, for who waits between two messages. */
export function SlowModeLine({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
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
