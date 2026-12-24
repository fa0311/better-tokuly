import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { create, identity, toDate } from "@tokuly/api";
import { birthdateEffects, birthdateStage } from "@tokuly/core/session";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { TextArea, TextField } from "#/components/ui/field";
import { accountClient, api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { adoptMe, keys } from "../data";
import { Group } from "../shell/settings-page";

/** The most characters of a reason (`ChangeBirthdateRequest.reason`). */
const REASON_MAX = 500;

/** The date on record, what waits, and what may still be changed. */
export function useBirthdate() {
  return useQuery({
    queryKey: keys.birthdate,
    queryFn: async () =>
      (await accountClient().getBirthdate({})).state ?? create(identity.BirthdateStateSchema),
  });
}

/** A day (`YYYY-MM-DD`), in words. */
function useDay(): (day: string) => string {
  const { i18n } = useTranslation("settings");
  return (day) =>
    new Date(`${day}T00:00:00`).toLocaleDateString(i18n.language, { dateStyle: "long" });
}

/**
 * The date on the account and the way to change it: what waits for a moderator, or the form. Nothing
 * is changed before the dialog has said what follows from it (`PreviewBirthdateChange`).
 */
export function BirthdateChange({
  me,
  state,
}: {
  me: identity.Me;
  state: identity.BirthdateState;
}) {
  const { t, i18n } = useTranslation("settings");
  const day = useDay();
  const stage = birthdateStage(state);
  return (
    <>
      <Group title={t("birthdate.change.current")} lead={t("birthdate.hint")}>
        <p className="text-xl font-black" data-testid="birthdate-on-record">
          {day(state.birthdate)}
        </p>
      </Group>
      {stage === "waiting" && state.waiting ? (
        <Group title={t("birthdate.change.waitingTitle")}>
          <div role="status" data-testid="birthdate-waiting">
            <p className="text-sm leading-relaxed">
              {t("birthdate.change.waitingBody", { date: day(state.waiting.birthdate) })}
            </p>
            <p className="mt-3 text-xs font-bold text-ink-soft">
              {t("birthdate.change.waitingReason")}
            </p>
            <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-wrap">
              {state.waiting.reason}
            </p>
          </div>
        </Group>
      ) : stage === "later" ? (
        <Group title={t("birthdate.change.laterTitle")}>
          <p className="text-sm leading-relaxed" data-testid="birthdate-later">
            {t("birthdate.change.laterBody", {
              date: toDate(state.nextRequestAt)?.toLocaleDateString(i18n.language, {
                dateStyle: "long",
              }),
            })}
          </p>
        </Group>
      ) : (
        <ChangeForm me={me} state={state} />
      )}
    </>
  );
}

/** A change as the dialog shows it: the date asked about, and the server's answer. */
interface Seen {
  birthdate: string;
  answer: identity.PreviewBirthdateChangeResponse;
}

function ChangeForm({ me, state }: { me: identity.Me; state: identity.BirthdateState }) {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const day = useDay();
  const [birthdate, setBirthdate] = useState("");
  const [reason, setReason] = useState("");
  // The dialog keeps what it shows while it closes.
  const [seen, setSeen] = useState<Seen>();
  const [open, setOpen] = useState(false);

  const preview = useMutation({
    mutationFn: async (asked: string): Promise<Seen> => ({
      birthdate: asked,
      answer: await accountClient().previewBirthdateChange({ birthdate: asked }),
    }),
    onSuccess: (next) => {
      setSeen(next);
      setOpen(true);
    },
  });
  const change = useMutation({
    mutationFn: (asked: string) =>
      accountClient().changeBirthdate({ birthdate: asked, reason: reason.trim() }),
    onSuccess: async (response) => {
      setOpen(false);
      toast.success(
        t(
          response.route === identity.BirthdateChangeRoute.CORRECTION
            ? "birthdate.change.done"
            : "birthdate.change.asked",
        ),
      );
      if (response.settings) queryClient.setQueryData(keys.settings, response.settings);
      queryClient.setQueryData(keys.birthdate, response.state);
      setBirthdate("");
      adoptMe(response.me);
      // Too young by it, or no longer: the next token is for what the account may do now.
      if (response.me?.tooYoung !== me.tooYoung) await api().session.refresh();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });

  const asks = seen?.answer.route === identity.BirthdateChangeRoute.REQUEST;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    preview.mutate(birthdate);
  };
  return (
    <Group
      title={t("birthdate.change.formTitle")}
      lead={t(
        state.correctionLeft ? "birthdate.change.formLead" : "birthdate.change.formLeadAsked",
      )}
    >
      <form method="post" onSubmit={submit} className="flex flex-col gap-4">
        <TextField
          label={t("birthdate.change.field")}
          hint={t("birthdate.change.fieldHint")}
          error={preview.error ? errorMessage(preview.error, { namespace: "settings" }) : undefined}
          type="date"
          value={birthdate}
          onChange={(event) => {
            setBirthdate(event.target.value);
            preview.reset();
          }}
          required
        />
        <Button
          type="submit"
          className="self-end"
          loading={preview.isPending}
          disabled={!birthdate}
        >
          {t("birthdate.change.check")}
        </Button>
      </form>
      {seen && (
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title={t("birthdate.change.confirmTitle", { date: day(seen.birthdate) })}
          confirmLabel={t(
            asks ? "birthdate.change.confirmRequest" : "birthdate.change.confirmCorrection",
          )}
          loading={change.isPending}
          confirmDisabled={asks && !reason.trim()}
          onConfirm={() => change.mutate(seen.birthdate)}
        >
          <ul
            data-testid="birthdate-effects"
            className="flex list-disc flex-col gap-2 rounded-2xl bg-surface-2 py-3 pr-4 pl-8 text-sm leading-relaxed"
          >
            {birthdateEffects(seen.answer, me).map((effect) => (
              <li key={effect}>{t(`birthdate.change.effects.${effect}`)}</li>
            ))}
          </ul>
          {asks && (
            <TextArea
              className="mt-4"
              label={t("birthdate.change.reason")}
              hint={t("birthdate.change.reasonHint")}
              placeholder={t("birthdate.change.reasonPlaceholder")}
              rows={3}
              maxLength={REASON_MAX}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          )}
        </ConfirmDialog>
      )}
    </Group>
  );
}
