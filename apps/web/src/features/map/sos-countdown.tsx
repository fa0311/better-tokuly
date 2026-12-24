import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mapKeys, SOS_COUNTDOWN_SECONDS, SOS_TIMEOUT_MS, sosTold } from "@tokuly/core/map";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { TextField } from "#/components/ui/field";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { safetyClient } from "./data";
import { sosWaits } from "./sos-host";

/** Opens the countdown over whatever page is shown; the dialog comes along with whoever can start it. */
export const startSosCountdown = () => sosWaits(SosCountdown);

/** The seconds in which an SOS can be taken back, then the SOS itself. */
function SosCountdown() {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const [left, setLeft] = useState(SOS_COUNTDOWN_SECONDS);
  const [message, setMessage] = useState("");
  const close = () => sosWaits(null);
  const trigger = useMutation({
    mutationFn: () =>
      safetyClient().triggerSos({ message: message.trim() }, { timeoutMs: SOS_TIMEOUT_MS }),
    onSuccess: ({ sos }) => {
      // The banner goes up from what the server answered, not from a second request that might fail.
      if (sos) sosTold(queryClient, sos, sos.user?.id);
      close();
    },
    // A failed SOS stays on screen: nobody may think help is on the way when it is not. It may have
    // gone out although no answer came back: then the map shows it running.
    onError: () => void queryClient.invalidateQueries({ queryKey: mapKeys.sos }),
  });

  // The countdown: one step a second, then it goes out.
  useEffect(() => {
    if (left <= 0) {
      trigger.mutate();
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !trigger.isPending && close()}
      title={trigger.isError ? t("sos.failedTitle") : t("sos.countdownTitle")}
      description={trigger.isError ? undefined : t("sos.countdownBody")}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={trigger.isPending}>
            {t("sos.cancel")}
          </Button>
          <Button
            variant="danger"
            onClick={() => (left <= 0 ? trigger.mutate() : setLeft(0))}
            loading={trigger.isPending}
          >
            {trigger.isError ? t("sos.retry") : t("sos.sendNow")}
          </Button>
        </>
      }
    >
      {trigger.isError ? (
        <div
          role="alert"
          data-testid="sos-failed"
          className="rounded-2xl border-2 border-danger bg-danger/10 p-4 text-sm leading-relaxed font-bold text-danger"
        >
          <p className="font-black">{t("sos.failedBody")}</p>
          <p className="mt-1">{errorMessage(trigger.error, { namespace: "map" })}</p>
        </div>
      ) : (
        <p
          className="text-center text-7xl font-black text-danger tabular-nums"
          data-testid="sos-countdown"
          aria-live="assertive"
        >
          {left}
        </p>
      )}
      <TextField
        className="mt-4"
        label={t("sos.messageLabel")}
        placeholder={t("sos.messagePlaceholder")}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        maxLength={200}
      />
    </Dialog>
  );
}
