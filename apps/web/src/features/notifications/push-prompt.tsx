import { BellOff, BellRing, X } from "lucide-react";
import type { ReactNode } from "react";
import { askPermission } from "#/components/permission";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { nudgeDismissed, useNudgeResting } from "#/lib/nudge";
import { useTranslation } from "#/lib/use-translation";
import { usePush } from "./use-push";

/**
 * The inbox's card while push is off on this browser. When one tap would turn it on, it explains
 * and its button opens the browser's prompt; when the browser blocks notifications for the site,
 * it says so and its button shows how to allow them in this browser. "Later" rests it for 3 days,
 * then 7, 14 and 30 (`@tokuly/core/nudge`), shared with the floating ask (`PushNudge`).
 * Until it is known whether the card is there, `placeholder` stands for the list it would push.
 */
export function PushPrompt({ placeholder }: { placeholder: ReactNode }) {
  const { t } = useTranslation("notifications");
  // Unread is quiet: it is an offer, made once it is known that push is off; the settings say what was not read.
  const push = usePush();
  const resting = useNudgeResting("push");
  if (!resting && push.status === "loading" && push.unread.length === 0)
    return <Held>{placeholder}</Held>;
  if (resting || (push.status !== "off" && push.status !== "denied")) return null;

  const dismiss = () => nudgeDismissed("push");
  if (push.status === "denied") {
    return (
      <section
        aria-label={t("push.prompt.blocked.title")}
        className="sticker relative mb-4 flex animate-pop-in items-start gap-3 rounded-card bg-surface p-4 pr-12"
      >
        <span className="sticker-sm grid size-11 shrink-0 place-items-center rounded-2xl bg-sun text-[#17122b]">
          <BellOff className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-black leading-snug">{t("push.prompt.blocked.title")}</p>
          <p className="mt-0.5 text-sm font-normal leading-snug text-ink-soft">
            {t("push.prompt.blocked.body")}
          </p>
          <Button
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={() => void askPermission("notifications")}
          >
            {t("push.prompt.blocked.how")}
          </Button>
        </div>
        <button
          type="button"
          aria-label={t("push.prompt.dismiss")}
          onClick={dismiss}
          className="absolute top-2 right-2 grid size-9 place-items-center rounded-full hover:bg-surface-2"
        >
          <X className="size-5" />
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label={t("push.prompt.title")}
      className="sticker relative mb-4 flex animate-pop-in items-start gap-3 rounded-card bg-lime p-4 pr-12 text-[#17122b]"
    >
      <span className="sticker-sm grid size-11 shrink-0 place-items-center rounded-2xl bg-white">
        <BellRing className="size-6 animate-wiggle" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-black leading-snug">{t("push.prompt.title")}</p>
        <p className="mt-0.5 text-sm font-normal leading-snug">{t("push.prompt.body")}</p>
        <Button
          size="sm"
          className="mt-3"
          loading={push.enable.isPending}
          onClick={() => push.enable.mutate()}
        >
          {t("push.prompt.enable")}
        </Button>
      </div>
      <button
        type="button"
        aria-label={t("push.prompt.dismiss")}
        onClick={dismiss}
        className="absolute top-2 right-2 grid size-9 place-items-center rounded-full hover:bg-black/10"
      >
        <X className="size-5" />
      </button>
    </section>
  );
}
