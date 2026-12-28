import { useQueryClient } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { todayYmd } from "@tokuly/core/plans";
import { birthdateEffects, moderatedAges } from "@tokuly/core/session";
import {
  BIRTHDATE_CHANGE_FIELD_OF_REASON,
  BIRTHDATE_FIELD_OF_REASON,
  birthdateReasonRule,
  birthdateRule,
} from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { formatterLocale } from "@tokuly/i18n/language";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ConfirmDialog } from "#/components/confirm";
import { reasonOf, showRefusal, submitForm, useAppForm, useSubmitting } from "#/components/form";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { type Account, isActive } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { deviceZone } from "#/platform/device";
import { BirthdateQuestion } from "./birthdate-question";
import { settingsKeys, useBirthdate } from "./data";

/** The most characters of a reason (`ChangeBirthdateRequest.reason`). */
const REASON_MAX = 500;

/** The date on the account, and the way to change it. */
export function BirthdateScreen() {
  const { t } = useTranslation("settings");
  const query = useBirthdate();
  return (
    <Page testID="settings-birthdate">
      {query.data && !query.data.birthdate ? (
        <>
          <Text className="text-sm leading-relaxed text-ink-soft">{t("birthdate.lead")}</Text>
          <BirthdateQuestion />
        </>
      ) : (
        <BirthdateChange />
      )}
    </Page>
  );
}

/** A day (`YYYY-MM-DD`) or a moment, in words. */
function useDay(): (day: string | Date | undefined) => string {
  const { i18n } = useTranslation("settings");
  return (day) =>
    (typeof day === "string" ? new Date(`${day}T00:00:00`) : day)?.toLocaleDateString(
      formatterLocale(i18n.language, Intl.DateTimeFormat),
      { dateStyle: "long" },
    ) ?? "";
}

/** What waits for a moderator, or the form: also for an account that is too young (`TooYoungGate`). */
export function BirthdateChange() {
  const { t } = useTranslation("settings");
  const day = useDay();
  const me = useMe();
  const query = useBirthdate();
  if (!me) return null;
  if (notRead(query) || !query.data) return <NotRead query={query} namespace="settings" />;
  const state = query.data;
  return (
    <>
      <Section title={t("birthdate.change.current")}>
        <View className="gap-1 p-4">
          <Text testID="birthdate-on-record" className="text-xl font-black text-ink">
            {day(state.birthdate)}
          </Text>
          <Text className="text-xs text-ink-soft">{t("birthdate.hint")}</Text>
        </View>
      </Section>
      {state.waiting ? (
        <Section title={t("birthdate.change.waitingTitle")}>
          <View testID="birthdate-waiting" className="gap-3 p-4">
            <Text className="text-sm leading-relaxed text-ink">
              {t("birthdate.change.waitingBody", { date: day(state.waiting.birthdate) })}
            </Text>
            <View className="gap-1">
              <Text className="text-xs font-bold text-ink-soft">
                {t("birthdate.change.waitingReason")}
              </Text>
              <Text className="text-sm leading-relaxed text-ink">{state.waiting.reason}</Text>
            </View>
          </View>
        </Section>
      ) : (
        <ChangeForm me={me} state={state} />
      )}
    </>
  );
}

/** A change as the sheet shows it: the date asked about, and the server's answer. */
interface Seen {
  account: Account;
  birthdate: string;
  answer: identity.PreviewBirthdateChangeResponse;
}

/** Nothing is changed before the sheet has said what follows from it (`PreviewBirthdateChange`). */
function ChangeForm({ me, state }: { me: identity.Me; state: identity.BirthdateState }) {
  const { t, i18n } = useTranslation("settings");
  const day = useDay();
  // The sheet keeps what it shows while it closes.
  const [seen, setSeen] = useState<Seen>();
  const [open, setOpen] = useState(false);
  const form = useAppForm({
    defaultValues: { birthdate: "" },
    onSubmit: async ({ value: { birthdate }, formApi }) => {
      try {
        await asAccount(async (account) => {
          const answer = await account.api
            .service(identity.AccountService)
            .previewBirthdateChange({ birthdate });
          if (!isActive(account)) return;
          setSeen({ account, birthdate, answer });
          setOpen(true);
        });
      } catch (error) {
        showRefusal(formApi, error, BIRTHDATE_FIELD_OF_REASON, "settings");
      }
    },
  });

  return (
    <Section title={t("birthdate.change.formTitle")}>
      <View className="gap-4 p-4">
        <Text className="text-sm leading-relaxed text-ink-soft">
          {t("birthdate.change.formLead", { ages: moderatedAges(state, i18n.language) })}
        </Text>
        {state.nextRequestAt && (
          <Text testID="birthdate-later-note" className="text-sm leading-relaxed text-ink">
            {t("birthdate.change.laterBody", { date: day(toDate(state.nextRequestAt)) })}
          </Text>
        )}
        <form.AppField
          name="birthdate"
          validators={{
            onChange: ({ value }) => reasonOf(birthdateRule(todayYmd(deviceZone())), value),
          }}
        >
          {(field) => (
            <field.Birthdate
              namespace="settings"
              testID="birthdate-new"
              label={t("birthdate.change.field")}
              hint={t("birthdate.change.fieldHint")}
            />
          )}
        </form.AppField>
        <form.AppForm>
          <form.SubmitButton testID="birthdate-check" block>
            {t("birthdate.change.check")}
          </form.SubmitButton>
        </form.AppForm>
      </View>
      {seen && (
        <ConfirmChange
          me={me}
          seen={seen}
          open={open}
          onOpenChange={setOpen}
          onChanged={() => form.reset()}
        />
      )}
    </Section>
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
        await asAccount(async (account) => {
          const response = await account.api
            .service(identity.AccountService)
            .changeBirthdate({ birthdate: seen.birthdate, reason: value.reason.trim() });
          // Another account took over meanwhile: the answer is not shown to it.
          if (!isActive(account)) return;
          onOpenChange(false);
          say(
            SETTINGS_ANSWERS,
            response.route === identity.BirthdateChangeRoute.CORRECTION
              ? "birthdate.change.done"
              : "birthdate.change.asked",
          );
          if (response.settings) queryClient.setQueryData(settingsKeys.settings, response.settings);
          queryClient.setQueryData(settingsKeys.birthdate, response.state);
          onChanged();
          if (response.me) account.api.session.updateMe(response.me);
          // Too young by it, or no longer: the next token is for what the account may do now.
          if (response.me?.tooYoung !== me.tooYoung) await account.api.session.refresh();
        }, seen.account);
      } catch (error) {
        showRefusal(formApi, error, BIRTHDATE_CHANGE_FIELD_OF_REASON, "settings");
      }
    },
  });
  const { submitting, blocked } = useSubmitting(form);
  return (
    <ConfirmDialog
      testID="birthdate-confirm"
      open={open}
      onOpenChange={onOpenChange}
      title={t("birthdate.change.confirmTitle", { date: day(seen.birthdate) })}
      confirmLabel={t(
        asks ? "birthdate.change.confirmRequest" : "birthdate.change.confirmCorrection",
      )}
      loading={submitting}
      confirmDisabled={blocked}
      onConfirm={() => void submitForm(form)}
    >
      <View testID="birthdate-effects" className="gap-2 rounded-2xl bg-surface-2 p-4">
        {birthdateEffects(seen.answer, me).map((effect) => (
          <Text key={effect} className="text-sm leading-relaxed text-ink">
            ・{t(`birthdate.change.effects.${effect}`, { age: me.minAge })}
          </Text>
        ))}
      </View>
      {asks && (
        <form.AppField name="reason" validators={{ onChange: birthdateReasonRule }}>
          {(field) => (
            <field.TextField
              namespace="settings"
              testID="birthdate-reason"
              label={t("birthdate.change.reason")}
              hint={t("birthdate.change.reasonHint")}
              placeholder={t("birthdate.change.reasonPlaceholder")}
              maxLength={REASON_MAX}
              multiline
            />
          )}
        </form.AppField>
      )}
    </ConfirmDialog>
  );
}
