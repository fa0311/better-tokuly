import { useMutation, useQueryClient } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { birthdateEffects, birthdateStage } from "@tokuly/core/session";
import { formatterLocale } from "@tokuly/i18n/language";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { BirthdateField } from "#/components/birthdate-field";
import { Button } from "#/components/button";
import { ConfirmDialog } from "#/components/confirm";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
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
  const stage = birthdateStage(state);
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
      {stage === "waiting" && state.waiting ? (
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
      ) : stage === "later" ? (
        <Section title={t("birthdate.change.laterTitle")}>
          <Text testID="birthdate-later-note" className="p-4 text-sm leading-relaxed text-ink">
            {t("birthdate.change.laterBody", { date: day(toDate(state.nextRequestAt)) })}
          </Text>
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
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const day = useDay();
  const [birthdate, setBirthdate] = useState("");
  const [reason, setReason] = useState("");
  // The sheet keeps what it shows while it closes.
  const [seen, setSeen] = useState<Seen>();
  const [open, setOpen] = useState(false);

  const preview = useMutation({
    mutationFn: async (asked: string): Promise<Seen | null> => {
      const account = currentAccount();
      if (!account) return null;
      const answer = await account.api
        .service(identity.AccountService)
        .previewBirthdateChange({ birthdate: asked });
      return { account, birthdate: asked, answer };
    },
    onSuccess: (next) => {
      if (!next || !isActive(next.account)) return;
      setSeen(next);
      setOpen(true);
    },
  });
  const change = useMutation({
    mutationFn: ({ account, birthdate: asked }: Seen) =>
      account.api
        .service(identity.AccountService)
        .changeBirthdate({ birthdate: asked, reason: reason.trim() }),
    onSuccess: async (response, { account }) => {
      // Another account took over meanwhile: the answer is not shown to it.
      if (!isActive(account)) return;
      setOpen(false);
      toast.success(
        t(
          response.route === identity.BirthdateChangeRoute.CORRECTION
            ? "birthdate.change.done"
            : "birthdate.change.asked",
        ),
      );
      if (response.settings) queryClient.setQueryData(settingsKeys.settings, response.settings);
      queryClient.setQueryData(settingsKeys.birthdate, response.state);
      setBirthdate("");
      if (response.me) account.api.session.updateMe(response.me);
      // Too young by it, or no longer: the next token is for what the account may do now.
      if (response.me?.tooYoung !== me.tooYoung) await account.api.session.refresh();
    },
    onError: (error, { account }) => {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "settings" }));
    },
  });

  const asks = seen?.answer.route === identity.BirthdateChangeRoute.REQUEST;
  return (
    <Section title={t("birthdate.change.formTitle")}>
      <View className="gap-4 p-4">
        <Text className="text-sm leading-relaxed text-ink-soft">
          {t(state.correctionLeft ? "birthdate.change.formLead" : "birthdate.change.formLeadAsked")}
        </Text>
        <BirthdateField
          testID="birthdate-new"
          label={t("birthdate.change.field")}
          hint={t("birthdate.change.fieldHint")}
          error={preview.error ? errorMessage(preview.error, { namespace: "settings" }) : undefined}
          value={birthdate}
          onChange={(value) => {
            setBirthdate(value);
            preview.reset();
          }}
        />
        <Button
          testID="birthdate-check"
          block
          loading={preview.isPending}
          disabled={!birthdate}
          onPress={() => preview.mutate(birthdate)}
        >
          {t("birthdate.change.check")}
        </Button>
      </View>
      {seen && (
        <ConfirmDialog
          testID="birthdate-confirm"
          open={open}
          onOpenChange={setOpen}
          title={t("birthdate.change.confirmTitle", { date: day(seen.birthdate) })}
          confirmLabel={t(
            asks ? "birthdate.change.confirmRequest" : "birthdate.change.confirmCorrection",
          )}
          loading={change.isPending}
          confirmDisabled={asks && !reason.trim()}
          onConfirm={() => change.mutate(seen)}
        >
          <View testID="birthdate-effects" className="gap-2 rounded-2xl bg-surface-2 p-4">
            {birthdateEffects(seen.answer, me).map((effect) => (
              <Text key={effect} className="text-sm leading-relaxed text-ink">
                ・{t(`birthdate.change.effects.${effect}`)}
              </Text>
            ))}
          </View>
          {asks && (
            <TextField
              testID="birthdate-reason"
              label={t("birthdate.change.reason")}
              hint={t("birthdate.change.reasonHint")}
              placeholder={t("birthdate.change.reasonPlaceholder")}
              value={reason}
              onChangeText={setReason}
              maxLength={REASON_MAX}
              multiline
            />
          )}
        </ConfirmDialog>
      )}
    </Section>
  );
}
