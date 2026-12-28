import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import {
  REPORT_TEXT_MAX,
  reportRoom,
  reportText,
  reportTextRule,
} from "@tokuly/core/engagement/rules";
import type { Evidence } from "@tokuly/secret-talk/evidence";
import { Flag } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { cn } from "#/lib/cn";
import { LEGAL_PATHS } from "#/lib/legal";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { engagementKeys, reportClient } from "./api";

/** The categories in the order they are offered, each with the emoji that leads its row. */
export const REPORT_CATEGORIES: {
  category: engagement.ReportCategory;
  key: string;
  emoji: string;
}[] = [
  { category: engagement.ReportCategory.SPAM, key: "SPAM", emoji: "📮" },
  { category: engagement.ReportCategory.HARASSMENT, key: "HARASSMENT", emoji: "😣" },
  { category: engagement.ReportCategory.HATE, key: "HATE", emoji: "🚫" },
  { category: engagement.ReportCategory.SEXUAL, key: "SEXUAL", emoji: "🔞" },
  { category: engagement.ReportCategory.VIOLENCE, key: "VIOLENCE", emoji: "💢" },
  { category: engagement.ReportCategory.SELF_HARM, key: "SELF_HARM", emoji: "🫂" },
  { category: engagement.ReportCategory.ILLEGAL, key: "ILLEGAL", emoji: "⚖️" },
  { category: engagement.ReportCategory.IMPERSONATION, key: "IMPERSONATION", emoji: "🎭" },
  { category: engagement.ReportCategory.COPYRIGHT, key: "COPYRIGHT", emoji: "©️" },
  { category: engagement.ReportCategory.OTHER, key: "OTHER", emoji: "💬" },
];

/** Key of a category's name in the `engagement` strings: `report.categories.<key>`. */
export function reportCategoryKey(category: engagement.ReportCategory): string {
  return REPORT_CATEGORIES.find((entry) => entry.category === category)?.key ?? "OTHER";
}

export interface ReportDialogProps {
  /** What is reported: content, a comment, or a user (`SubjectType.USER` with the UUID or the handle). */
  subject: Subject;
  open: boolean;
  onOpenChange(open: boolean): void;
  /** What the person is reporting, in words: "@handle のノート". Shown under the title. */
  label?: string;
  /**
   * The subject lives on another server (an account there, or its post):
   * the person may ask for that server to be told too (`forwardToRemote`).
   */
  remote?: boolean;
  /**
   * Content the server cannot see (a secret talk's message, decrypted on this
   * device), sent along with the report so the moderators can read it. The
   * dialog says so.
   */
  attached?: string;
  /**
   * The files of such a message, decrypted on this device: they go along when
   * the person leaves the choice on, which says who will see them.
   */
  files?: Evidence;
}

/**
 * Reports a subject to the moderation team: pick what is wrong, optionally
 * say more. The report then shows up under "my reports" with its status.
 */
export function ReportDialog({
  subject,
  open,
  onOpenChange,
  label,
  remote,
  attached,
  files,
}: ReportDialogProps) {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const textMax = reportRoom(attached);
  const form = useAppForm({
    defaultValues: {
      category: undefined as engagement.ReportCategory | undefined,
      text: "",
      forward: false,
      withFiles: true,
    },
    onSubmit: async ({ value, formApi }) => {
      let evidenceAssetIds: string[] = [];
      if (files && value.withFiles) {
        try {
          evidenceAssetIds = await files.upload();
        } catch (error) {
          console.error("report: could not include the files", error);
          say(ENGAGEMENT_ANSWERS, "report.filesFailed");
          return;
        }
      }
      try {
        await reportClient().createReport({
          subject,
          category: value.category,
          text: reportText(value.text, attached),
          forwardToRemote: Boolean(remote) && value.forward,
          evidenceAssetIds,
        });
        void queryClient.invalidateQueries({ queryKey: engagementKeys.reports });
        say(
          ENGAGEMENT_ANSWERS,
          "report.sent",
          {},
          { step: () => void navigate({ to: "/activity", search: { tab: "reports" } }) },
        );
        onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, { REPORT_TEXT_TOO_LONG: "text" }, "engagement");
      }
    },
  });
  const { category, text } = useStore(form.store, (state) => state.values);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("report.title")}
        description={label ? t("report.leadFor", { label }) : t("report.lead")}
        cancelLabel={t("report.cancel")}
        danger
        submitLabel={t("report.send")}
        submitProps={{ disabled: category === undefined }}
        formClassName=""
      >
        {/* Over the reasons: on a phone the rest is out of sight when one is picked and sent. */}
        {(attached || files) && (
          <div className="mb-4">
            {attached && (
              <p className="rounded-2xl bg-surface-2 px-3 py-2.5 text-xs text-ink-soft">
                {t("report.attached")}
              </p>
            )}
            {files && (
              <form.AppField name="withFiles">
                {(field) => (
                  <field.Control>
                    {(on: boolean, change) => (
                      <Agreed
                        label={t("report.files", { count: files.count })}
                        hint={t("report.filesHint")}
                        checked={on}
                        onChange={change}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            )}
          </div>
        )}
        <ChoiceGroup
          label={t("report.reason")}
          value={category}
          onChange={(next) => form.setFieldValue("category", next)}
          className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
        >
          {REPORT_CATEGORIES.map((entry) => {
            const selected = entry.category === category;
            return (
              <Choice
                key={entry.key}
                value={entry.category}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left text-[15px] font-bold transition-colors",
                  selected ? "border-ink bg-brand-soft" : "border-line hover:border-ink-faint",
                )}
              >
                <span aria-hidden className="text-xl leading-none">
                  {entry.emoji}
                </span>
                {t(`report.categories.${entry.key}`)}
              </Choice>
            );
          })}
        </ChoiceGroup>
        <form.AppField
          name="text"
          validators={{ onChange: reportTextRule(REPORT_TEXT_MAX - textMax) }}
        >
          {(field) => (
            <field.TextArea
              className="mt-4"
              namespace="engagement"
              label={t("report.details")}
              placeholder={t("report.detailsPlaceholder")}
              maxLength={textMax}
              hint={t("report.detailsHint", { count: textMax - text.length })}
            />
          )}
        </form.AppField>
        {remote && (
          <form.AppField name="forward">
            {(field) => (
              <field.Control>
                {(on: boolean, change) => (
                  <Agreed
                    label={t("report.forward")}
                    hint={t("report.forwardHint")}
                    checked={on}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        )}
        {/* What the server allows, for someone unsure whether to report; beside the dialog, so the choice stays. */}
        <Link
          to={LEGAL_PATHS.rules}
          target="_blank"
          rel="noopener"
          className="mt-3 flex min-h-11 w-fit items-center text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          {t("report.rules")}
        </Link>
      </FormDialog>
    </form.AppForm>
  );
}

/** Something that goes along with the report, or to somebody else, when the person agrees. */
function Agreed({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange(checked: boolean): void;
}) {
  return (
    <label className="mt-3 flex items-start gap-2.5 rounded-2xl bg-surface-2 px-3 py-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 size-4 shrink-0 accent-brand"
      />
      <span>
        <span className="block text-sm font-bold">{label}</span>
        <span className="block text-xs text-ink-soft">{hint}</span>
      </span>
    </label>
  );
}

/**
 * A "report" button with its dialog, for screens that have no menu to put
 * the action in (a profile's action row).
 */
export function ReportButton({ subject, label }: Pick<ReportDialogProps, "subject" | "label">) {
  const { t } = useTranslation("engagement");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" icon={<Flag className="size-4" />} onClick={() => setOpen(true)}>
        {t("report.action")}
      </Button>
      <ReportDialog subject={subject} label={label} open={open} onOpenChange={setOpen} />
    </>
  );
}
