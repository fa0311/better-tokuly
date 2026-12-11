import { BellRing, X } from "lucide-react";
import { Button } from "#/components/ui/button";
import { nudgeDismissed, useFloating } from "#/lib/nudge";
import { useTranslation } from "#/lib/use-translation";
import { usePush } from "./use-push";

/** What brought the card: the first visit (or the end of a cool-down), the first friend, the first message. */
export type PushMoment = "welcome" | "friend" | "message";

/**
 * The floating ask to turn push on, over the tab bar on a calm page. It is our explanation: the
 * browser's own prompt opens only from its button. Only while one tap would turn push on (not
 * when the browser blocks it: the inbox's card shows how to allow it then); "later" rests it for
 * 3 days, then 7, 14 and 30 (`@tokuly/core/nudge`). `onGone` is called once it is answered.
 */
export function PushNudge({ moment, onGone }: { moment: PushMoment; onGone(): void }) {
  const { t } = useTranslation("notifications");
  const push = usePush();
  const shown = push.status === "off";
  useFloating("push", shown);
  if (!shown) return null;

  const later = () => {
    nudgeDismissed("push");
    onGone();
  };

  return (
    <aside
      aria-label={t(`push.prompt.moment.${moment}.title`)}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[calc(max(env(safe-area-inset-bottom),0.75rem)+5rem)] md:pb-6"
    >
      <div
        data-testid="push-nudge"
        className="sticker pointer-events-auto relative flex w-full max-w-md animate-slide-up items-center gap-3 rounded-3xl bg-lime p-3 text-[#17122b]"
      >
        <span className="sticker-sm grid size-11 shrink-0 place-items-center rounded-2xl bg-white">
          <BellRing className="size-6 animate-wiggle" />
        </span>
        <div className="min-w-0 flex-1 [word-break:auto-phrase]">
          <p className="font-black leading-snug">{t(`push.prompt.moment.${moment}.title`)}</p>
          <p className="text-[13px] font-normal leading-snug">
            {t(`push.prompt.moment.${moment}.body`)}
          </p>
        </div>
        <Button
          size="sm"
          className="shrink-0"
          loading={push.enable.isPending}
          onClick={() =>
            push.enable.mutate(undefined, {
              // A "no" to the browser's prompt is an answer too: rest as after "later".
              onError: () => nudgeDismissed("push"),
              onSettled: onGone,
            })
          }
        >
          {t("push.prompt.enable")}
        </Button>
        {/* On the corner, so it takes no room from the text; the ring around it widens what a finger can hit. */}
        <button
          type="button"
          aria-label={t("push.prompt.dismiss")}
          onClick={later}
          className="sticker-sm absolute -top-3 -right-2 grid size-8 place-items-center rounded-full bg-surface text-ink-soft before:absolute before:-inset-2 before:content-[''] hover:text-ink"
        >
          <X className="size-4" />
        </button>
      </div>
    </aside>
  );
}
