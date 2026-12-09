import { common, engagement } from "@tokuly/api";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { AccountChanged, currentAccount, ensureActive } from "#/features/session/account";
import { errorMessage } from "#/lib/errors";

const REPORT_CATEGORIES = [
  ["SPAM", engagement.ReportCategory.SPAM],
  ["HARASSMENT", engagement.ReportCategory.HARASSMENT],
  ["HATE", engagement.ReportCategory.HATE],
  ["SEXUAL", engagement.ReportCategory.SEXUAL],
  ["VIOLENCE", engagement.ReportCategory.VIOLENCE],
  ["SELF_HARM", engagement.ReportCategory.SELF_HARM],
  ["ILLEGAL", engagement.ReportCategory.ILLEGAL],
  ["OTHER", engagement.ReportCategory.OTHER],
] as const;

/** Choose a reason, confirm it, and report this Moment to moderation. */
export function MomentReportSheet({
  momentId,
  onClose,
}: {
  momentId: string | null;
  onClose(): void;
}) {
  const { t: tMoments } = useTranslation("moments");
  const { t: tMobile } = useTranslation("mobile");

  const askFirst = (
    id: string,
    key: (typeof REPORT_CATEGORIES)[number][0],
    category: engagement.ReportCategory,
  ) => {
    const reason = tMobile(`ask.report.categories.${key}`);
    void confirm({
      title: tMoments("report.confirmTitle"),
      description: tMoments("report.confirmBody", { reason }),
      confirmLabel: tMoments("report.confirmSend"),
      cancelLabel: tMoments("report.cancel"),
      danger: true,
      onConfirm: () => void send(id, category),
    });
  };

  const send = async (id: string, category: engagement.ReportCategory) => {
    const account = currentAccount();
    if (!account) return;
    try {
      await account.api.service(engagement.ReportService).createReport({
        subject: { type: common.SubjectType.MOMENT, id },
        category,
        text: "",
      });
      ensureActive(account);
      toast.success(tMoments("report.sent"));
    } catch (error) {
      if (!(error instanceof AccountChanged))
        toast.error(tMoments("report.failed"), { description: errorMessage(error) });
    }
  };

  return (
    <ActionSheet
      visible={momentId !== null}
      title={tMobile("ask.report.title")}
      onClose={onClose}
      actions={REPORT_CATEGORIES.map(([key, category]) => ({
        key: `report-${key}`,
        label: tMobile(`ask.report.categories.${key}`),
        onPress: () => momentId && askFirst(momentId, key, category),
      }))}
    />
  );
}
