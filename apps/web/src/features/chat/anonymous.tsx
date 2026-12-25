import type { chat } from "@tokuly/api";
import { isAnonymous } from "@tokuly/core/chat";
import { VenetianMask } from "lucide-react";
import { useTranslation } from "#/lib/use-translation";

/**
 * What being anonymous in a group is and is not, said where a person makes or joins one: hidden
 * from the other members, not from who runs the service.
 */
export function AnonymousNotice() {
  const { t } = useTranslation("chat");
  return (
    <section
      className="flex gap-3 rounded-2xl bg-surface-2 px-4 py-3 text-start"
      data-testid="anonymous-notice"
    >
      <VenetianMask className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
        <p className="font-black">{t("anonymous.notice.title")}</p>
        <p>{t("anonymous.notice.members")}</p>
        <p>{t("anonymous.notice.operator")}</p>
      </div>
    </section>
  );
}

/** Beside the name of a group whose members are personas. */
export function AnonymousMark({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  if (!isAnonymous(conversation)) return null;
  return (
    <VenetianMask
      className="size-4 shrink-0 text-ink-soft"
      role="img"
      aria-label={t("anonymous.badge")}
      data-testid="anonymous-mark"
    />
  );
}
