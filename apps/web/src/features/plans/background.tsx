import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { planKeys } from "@tokuly/core/plans/keys";
import { rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { onFramesLoading, realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";

/**
 * Runs while someone is signed in: keeps loaded plans, polls, counters and
 * free statuses current from the realtime connection, and says so at once
 * when a friend answers "あそぼ！" to the person's own status.
 */
export default function PlansBackground() {
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { i18n } = useTranslation("plans");

  useEffect(() => {
    // The hook's `t` is new whenever any namespace loads; resubscribing then would drop the frames
    // waiting for their handler. This one stays and reads the current language.
    const t = i18n.getFixedT(null, "plans");
    const client = realtime();
    // Whatever changed before the connection was up, or while it was down, was not announced.
    const offWelcome = rereadOnWelcome(queryClient, client, [planKeys.all]);
    const offEvents = onFramesLoading("plans", () =>
      import("./frames").then(({ applyPlansEvent }) => ({ event }) => {
        applyPlansEvent(queryClient, event);
        if (event.case !== "freeAnswer") return;
        const text = t("free.answerToast", { name: nameOf({ user: event.value.user }) });
        toast(event.value.message ? `${text}「${event.value.message}」` : text, {
          icon: "🙌",
          action: {
            label: t("free.answerToastOpen"),
            onClick: () => void router.navigate({ to: "/plans/free" }),
          },
        });
      }),
    );
    client.start();
    return () => {
      offWelcome();
      offEvents();
    };
  }, [queryClient, router, i18n]);

  return null;
}
