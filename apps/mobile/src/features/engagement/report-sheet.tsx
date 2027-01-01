import { useStore } from "@tanstack/react-form";
import { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { REPORT_CATEGORIES } from "@tokuly/core/engagement/reports";
import { REPORT_TEXT_MAX, reportTextRule } from "@tokuly/core/engagement/rules";
import type { Evidence } from "@tokuly/secret-talk/evidence";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Notice } from "#/components/notice";
import { FormScrollView } from "#/components/reveal";
import { RowBlock } from "#/components/row";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { WEB_URL } from "#/lib/config";
import { say } from "#/lib/say";

/** The step after a report: what became of the ones the viewer sent. */
export const viewMyReports = () => router.push("/activity?tab=reports");

interface Reported {
  /** What is reported, in words: "@handle のノート". Said under the title. */
  label?: string;
  /**
   * For content the server cannot see (a secret talk's message, as this phone reads it): it goes along, and the
   * sheet says so. Its files go along when the person leaves the switch on.
   */
  evidence?: Evidence;
  /** It is from another server: the person may ask for that one to be told too. */
  remote?: boolean;
}

/**
 * Reports any subject (a stream, a chat line, a comment) to the moderation team, as the web's `ReportDialog`: pick
 * what is wrong, say more if there is more to say, and send it.
 */
export function ReportSheet({
  subject,
  onClose,
  label,
  evidence,
  remote = false,
}: Reported & {
  /** What is reported; `null` closes the sheet. */
  subject: Subject | null;
  onClose(): void;
}) {
  // What it was about stays in the sheet while that closes.
  const [about, setAbout] = useState({ subject, label, evidence, remote });
  if (
    subject &&
    (about.subject?.id !== subject.id ||
      about.subject.type !== subject.type ||
      about.label !== label ||
      about.evidence !== evidence ||
      about.remote !== remote)
  )
    setAbout({ subject, label, evidence, remote });
  return (
    <Sheet visible={subject !== null} onClose={onClose} testID="report-sheet">
      {about.subject && <ReportForm {...about} subject={about.subject} onSent={onClose} />}
    </Sheet>
  );
}

function ReportForm({
  subject,
  label,
  evidence,
  remote,
  onSent,
}: Reported & { subject: Subject; onSent(): void }) {
  const { t } = useTranslation("engagement");
  // Closed while a video is still on its way, the sheet may be open again for something else by the answer.
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);
  const form = useAppForm({
    defaultValues: {
      category: undefined as engagement.ReportCategory | undefined,
      text: "",
      forward: false,
      withFiles: true,
    },
    onSubmit: async ({ value, formApi }) => {
      const sendsFiles = value.withFiles && Boolean(evidence?.count);
      // A video takes its time.
      const waiting = sendsFiles ? toast.loading(t("report.sendingFiles")) : undefined;
      let ready = false;
      try {
        const sent = await asAccount(async (account) => {
          const handedIn = await evidence?.handIn(value.withFiles);
          ready = true;
          return account.api.service(engagement.ReportService).createReport({
            subject,
            category: value.category,
            text: value.text.trim(),
            forwardToRemote: Boolean(remote) && value.forward,
            ...handedIn,
          });
        });
        if (!sent) return;
        say(ENGAGEMENT_ANSWERS, "report.sent", {}, { step: viewMyReports });
        if (open.current) onSent();
      } catch (error) {
        if (ready) showRefusal(formApi, error, { REPORT_TEXT_TOO_LONG: "text" }, "engagement");
        else say(ENGAGEMENT_ANSWERS, sendsFiles ? "report.filesFailed" : "report.messageFailed");
      } finally {
        if (waiting !== undefined) toast.dismiss(waiting);
      }
    },
  });
  const { category, text } = useStore(form.store, (state) => state.values);
  const { submitting } = useSubmitting(form);
  return (
    <form.AppForm>
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          <form.SubmitButton
            testID="report-send"
            variant="danger"
            block
            disabled={category === undefined}
          >
            {t("report.send")}
          </form.SubmitButton>
        }
      >
        <Heading level={3} centered>
          {t("report.title")}
        </Heading>
        <Text className="text-center text-sm leading-5 text-ink-soft">
          {label ? t("report.leadFor", { label }) : t("report.lead")}
        </Text>
        <SentFields sending={submitting} className="gap-4">
          {/* Over the reasons: the rest is out of sight when one is picked and sent. */}
          {evidence && <Notice>{t("report.attached")}</Notice>}
          {evidence !== undefined && evidence.count > 0 && (
            <RowBlock card>
              <form.AppField name="withFiles">
                {(field) => (
                  <field.Control>
                    {(on: boolean, change) => (
                      <SwitchRow
                        testID="report-files"
                        label={t("report.files", { count: evidence.count })}
                        hint={t("report.filesHint")}
                        value={on}
                        onChange={change}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            </RowBlock>
          )}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={t("report.reason")}
            className="gap-1.5"
          >
            {REPORT_CATEGORIES.map((entry) => {
              const selected = entry.category === category;
              return (
                // Drawn by hand: a choice of the form.
                <Pressable
                  key={entry.key}
                  testID={`report-${entry.key}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={t(`report.categories.${entry.key}`)}
                  onPress={() => form.setFieldValue("category", entry.category)}
                  className={`min-h-12 flex-row items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 ${selected ? "border-ink bg-brand-soft" : "border-line active:bg-surface-2"}`}
                >
                  <Text className="text-xl leading-6">{entry.emoji}</Text>
                  <Text className="flex-1 font-bold text-ink">
                    {t(`report.categories.${entry.key}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <form.AppField name="text" validators={{ onChange: reportTextRule() }}>
            {(field) => (
              <field.TextField
                // On its way already: closing the sheet loses none of it.
                passing={submitting}
                namespace="engagement"
                testID="report-text"
                label={t("report.details")}
                placeholder={t("report.detailsPlaceholder")}
                maxLength={REPORT_TEXT_MAX}
                hint={t("report.detailsHint", { count: REPORT_TEXT_MAX - text.length })}
                multiline
              />
            )}
          </form.AppField>
          {remote && (
            <RowBlock card>
              <form.AppField name="forward">
                {(field) => (
                  <field.Control>
                    {(on: boolean, change) => (
                      <SwitchRow
                        testID="report-forward"
                        label={t("report.forward")}
                        hint={t("report.forwardHint")}
                        value={on}
                        onChange={change}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            </RowBlock>
          )}
        </SentFields>
        {/* What the server allows, for someone unsure whether to report. */}
        <View className="items-start">
          <Button
            testID="report-rules"
            size="sm"
            variant="ghost"
            onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/rules`)}
          >
            {t("report.rules")}
          </Button>
        </View>
      </FormScrollView>
    </form.AppForm>
  );
}
