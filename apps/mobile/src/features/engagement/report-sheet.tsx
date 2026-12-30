import { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import type { Evidence } from "@tokuly/secret-talk/evidence";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { SwitchRow } from "#/components/form-rows";
import { toast } from "#/components/toast";
import { askToForward } from "#/features/federation/forward";
import { asAccount } from "#/features/session/as-account";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";

const { ReportCategory } = engagement;

/** The step after a report: what became of the ones the viewer sent. */
export const viewMyReports = () => router.push("/activity?tab=reports");

/** The categories in the order they are offered; their names are `engagement:report.categories.<key>`. */
const REPORT_CATEGORIES = [
  ["SPAM", ReportCategory.SPAM],
  ["HARASSMENT", ReportCategory.HARASSMENT],
  ["HATE", ReportCategory.HATE],
  ["SEXUAL", ReportCategory.SEXUAL],
  ["VIOLENCE", ReportCategory.VIOLENCE],
  ["SELF_HARM", ReportCategory.SELF_HARM],
  ["ILLEGAL", ReportCategory.ILLEGAL],
  ["IMPERSONATION", ReportCategory.IMPERSONATION],
  ["COPYRIGHT", ReportCategory.COPYRIGHT],
  ["OTHER", ReportCategory.OTHER],
] as const;

/**
 * Reports any subject (a stream, a chat line, a comment) to the moderation team: pick what is
 * wrong, and it is sent as the account that picked it.
 */
export function ReportSheet({
  subject,
  evidence,
  remote = false,
  onClose,
}: {
  /** What is reported; `null` closes the sheet. */
  subject: Subject | null;
  /**
   * For content the server cannot see (a secret talk's message, as this phone reads it): it goes along, and the
   * sheet says so. Its files go along when the person leaves the switch on.
   */
  evidence?: Evidence;
  /** It is from another server: whether that one is told is asked once a reason is picked. */
  remote?: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("engagement");
  const { t: aboutServer } = useTranslation("federation");
  const [withFiles, setWithFiles] = useState(true);
  // Every report starts with them.
  const [of, setOf] = useState(evidence);
  if (evidence && of !== evidence) {
    setOf(evidence);
    setWithFiles(true);
  }
  const send = async (category: engagement.ReportCategory) => {
    if (!subject) return;
    const sendsFiles = withFiles && Boolean(evidence?.count);
    // The sheet is closed by now, and a video takes its time.
    const waiting = sendsFiles ? toast.loading(t("report.sendingFiles")) : undefined;
    let ready = false;
    try {
      const sent = await asAccount(async (account) => {
        const forwardToRemote = remote && (await askToForward(aboutServer));
        const handedIn = await evidence?.handIn(withFiles);
        ready = true;
        return account.api.service(engagement.ReportService).createReport({
          subject,
          category,
          forwardToRemote,
          ...handedIn,
        });
      });
      if (sent) say(ENGAGEMENT_ANSWERS, "report.sent", {}, { step: viewMyReports });
    } catch (error) {
      if (ready) toast.error(errorMessage(error, { namespace: "engagement" }));
      else say(ENGAGEMENT_ANSWERS, sendsFiles ? "report.filesFailed" : "report.messageFailed");
    } finally {
      if (waiting !== undefined) toast.dismiss(waiting);
    }
  };
  return (
    <ActionSheet
      visible={subject !== null}
      title={t("report.title")}
      description={evidence && t("report.attached")}
      onClose={onClose}
      actions={[
        ...REPORT_CATEGORIES.map(([key, category]) => ({
          key,
          label: t(`report.categories.${key}`),
          onPress: () => void send(category),
        })),
        // What the server allows, for someone unsure whether to report.
        {
          key: "rules",
          label: t("report.rules"),
          onPress: () => void WebBrowser.openBrowserAsync(`${WEB_URL}/rules`),
        },
      ]}
    >
      {evidence !== undefined && evidence.count > 0 && (
        <SwitchRow
          testID="report-files"
          label={t("report.files", { count: evidence.count })}
          hint={t("report.filesHint")}
          value={withFiles}
          onChange={setWithFiles}
        />
      )}
    </ActionSheet>
  );
}
