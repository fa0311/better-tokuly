import { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { toast } from "#/components/toast";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";

const { ReportCategory } = engagement;

/** The categories in the order they are offered; their names are `live:app.report.categories.<key>`. */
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
 * wrong, and it is sent (as the account that picked it; the client is taken
 * before anything is awaited).
 */
export function ReportSheet({
  subject,
  onClose,
}: {
  /** What is reported; `null` closes the sheet. */
  subject: Subject | null;
  onClose(): void;
}) {
  const { t } = useTranslation("live");
  const send = async (category: engagement.ReportCategory) => {
    if (!subject) return;
    const reports = api().service(engagement.ReportService);
    try {
      await reports.createReport({ subject, category, text: "" });
      toast.success(t("app.report.sent"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "live" }));
    }
  };
  return (
    <ActionSheet
      visible={subject !== null}
      title={t("app.report.title")}
      onClose={onClose}
      actions={REPORT_CATEGORIES.map(([key, category]) => ({
        key,
        label: t(`app.report.categories.${key}`),
        onPress: () => void send(category),
      }))}
    />
  );
}
