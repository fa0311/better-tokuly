import { BellRing } from "lucide-react";
import { Button } from "#/components/ui/button";
import { FloatingOffer } from "#/components/ui/floating-offer";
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
    <FloatingOffer
      label={t(`push.prompt.moment.${moment}.title`)}
      dismissLabel={t("push.prompt.dismiss")}
      onDismiss={later}
      className="bg-lime text-[#17122b]"
      data-testid="push-nudge"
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
    </FloatingOffer>
  );
}
