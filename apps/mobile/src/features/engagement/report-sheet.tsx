import { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { reportText } from "@tokuly/core/engagement/rules";
import * as WebBrowser from "expo-web-browser";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";

const { ReportCategory } = engagement;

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
  attached,
  onClose,
}: {
  /** What is reported; `null` closes the sheet. */
  subject: Subject | null;
  /** Content the server cannot see (a secret talk's message, as this phone reads it): it goes along, and the sheet says so. */
  attached?: string;
  onClose(): void;
}) {
  const { t } = useTranslation("engagement");
  const send = async (category: engagement.ReportCategory) => {
    if (!subject) return;
    try {
      const sent = await asAccount((account) =>
        account.api.service(engagement.ReportService).createReport({
          subject,
          category,
          text: reportText("", attached),
        }),
      );
      if (sent) toast.success(t("report.sent"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
  return (
    <ActionSheet
      visible={subject !== null}
      title={t("report.title")}
      description={attached && t("report.attached")}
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
    />
  );
}
