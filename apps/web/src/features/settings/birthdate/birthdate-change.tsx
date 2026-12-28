import { useQuery, useQueryClient } from "@tanstack/react-query";
import { create, identity, maxLength, toDate } from "@tokuly/api";
import { birthdateEffects, moderatedAges } from "@tokuly/core/session";
import {
  BIRTHDATE_CHANGE_FIELD_OF_REASON,
  BIRTHDATE_FIELD_OF_REASON,
  birthdateReasonRule,
  birthdateRule,
} from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useState } from "react";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { accountToday } from "#/lib/account-time";
import { accountClient, api } from "#/lib/api";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { adoptMe, keys } from "../data";
import { Group } from "../shell/settings-page";

/** The most characters of a reason. */
const REASON_MAX = maxLength(identity.ChangeBirthdateRequestSchema, "reason");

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
  const { t } = useTranslation("settings");
  const day = useDay();
  return (
    <>
      <Group title={t("birthdate.change.current")} lead={t("birthdate.hint")}>
        <p className="text-xl font-black" data-testid="birthdate-on-record">
          {day(state.birthdate)}
        </p>
      </Group>
      {state.waiting ? (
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
  const { t, i18n } = useTranslation("settings");
  // The dialog keeps what it shows while it closes.
  const [seen, setSeen] = useState<Seen>();
  const [open, setOpen] = useState(false);

  const form = useAppForm({
    defaultValues: { birthdate: "" },
    onSubmit: async ({ value: { birthdate }, formApi }) => {
      try {
        setSeen({ birthdate, answer: await accountClient().previewBirthdateChange({ birthdate }) });
        setOpen(true);
      } catch (error) {
        showRefusal(formApi, error, BIRTHDATE_FIELD_OF_REASON, "settings");
      }
    },
  });

  return (
    <Group
      title={t("birthdate.change.formTitle")}
      lead={t("birthdate.change.formLead", { ages: moderatedAges(state, i18n.language) })}
    >
      {state.nextRequestAt && (
        <p className="mb-4 text-sm leading-relaxed" data-testid="birthdate-later">
          {t("birthdate.change.laterBody", {
            date: toDate(state.nextRequestAt)?.toLocaleDateString(i18n.language, {
              dateStyle: "long",
            }),
          })}
        </p>
      )}
      <form.AppForm>
        <form.Form className="flex flex-col gap-4">
          <form.AppField name="birthdate" validators={{ onChange: birthdateRule(accountToday()) }}>
            {(field) => (
              <field.TextField
                namespace="settings"
                label={t("birthdate.change.field")}
                hint={t("birthdate.change.fieldHint")}
                type="date"
                required
              />
            )}
          </form.AppField>
          <form.SubmitButton className="self-end">{t("birthdate.change.check")}</form.SubmitButton>
        </form.Form>
      </form.AppForm>
      {seen && (
        <ConfirmChange
          me={me}
          seen={seen}
          open={open}
          onOpenChange={setOpen}
          onChanged={() => form.reset()}
        />
      )}
    </Group>
  );
}

/** What follows from the change, and the reason where a moderator decides. */
function ConfirmChange({
  me,
  seen,
  open,
  onOpenChange,
  onChanged,
}: {
  me: identity.Me;
  seen: Seen;
  open: boolean;
  onOpenChange(open: boolean): void;
  onChanged(): void;
}) {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const day = useDay();
  const asks = seen.answer.route === identity.BirthdateChangeRoute.REQUEST;
  const form = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await accountClient().changeBirthdate({
          birthdate: seen.birthdate,
          reason: value.reason.trim(),
        });
        onOpenChange(false);
        say(
          SETTINGS_ANSWERS,
          response.route === identity.BirthdateChangeRoute.CORRECTION
            ? "birthdate.change.done"
            : "birthdate.change.asked",
        );
        if (response.settings) queryClient.setQueryData(keys.settings, response.settings);
        queryClient.setQueryData(keys.birthdate, response.state);
        onChanged();
        adoptMe(response.me);
        // Too young by it, or no longer: the next token is for what the account may do now.
        if (response.me?.tooYoung !== me.tooYoung) await api().session.refresh();
      } catch (error) {
        showRefusal(formApi, error, BIRTHDATE_CHANGE_FIELD_OF_REASON, "settings");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("birthdate.change.confirmTitle", { date: day(seen.birthdate) })}
        submitLabel={t(
          asks ? "birthdate.change.confirmRequest" : "birthdate.change.confirmCorrection",
        )}
      >
        <ul
          data-testid="birthdate-effects"
          className="flex list-disc flex-col gap-2 rounded-2xl bg-surface-2 py-3 pr-4 pl-8 text-sm leading-relaxed"
        >
          {birthdateEffects(seen.answer, me).map((effect) => (
            <li key={effect}>{t(`birthdate.change.effects.${effect}`, { age: me.minAge })}</li>
          ))}
        </ul>
        {asks && (
          <form.AppField name="reason" validators={{ onChange: birthdateReasonRule }}>
            {(field) => (
              <field.TextArea
                label={t("birthdate.change.reason")}
                hint={t("birthdate.change.reasonHint")}
                placeholder={t("birthdate.change.reasonPlaceholder")}
                rows={3}
                maxLength={REASON_MAX}
              />
            )}
          </form.AppField>
        )}
      </FormDialog>
    </form.AppForm>
  );
}
