import { Link } from "@tanstack/react-router";
import type { admin } from "@tokuly/api";
import { useTranslation } from "#/lib/use-translation";
import { formatDate, formatDateTime } from "../format";
import { UserCell } from "../ui/user";
import { ActionAftermath, ActionChip } from "./parts";

/**
 * Moderation log entries as a compact timeline: used for a case's history
 * and an account's recent record. `showTarget` adds who the action was taken
 * against; `showCase` links the case it belongs to.
 */
export function ActionList({
  actions,
  showTarget,
  showCase,
  empty,
}: {
  actions: admin.ModerationAction[];
  showTarget?: boolean;
  showCase?: boolean;
  empty: string;
}) {
  const { t, i18n } = useTranslation("admin");
  if (actions.length === 0) return <p className="px-4 py-4 text-sm text-ink-faint">{empty}</p>;
  return (
    <ol className="divide-y divide-line">
      {actions.map((action) => (
        <li key={action.id} className="flex flex-col gap-1.5 px-4 py-3 text-sm">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <ActionChip kind={action.kind} />
            <ActionAftermath action={action} />
            <span className="text-xs text-ink-soft">
              {(action.dayOnly ? formatDate : formatDateTime)(i18n.language, action.createdAt)}
            </span>
            {showCase && action.caseId && (
              <Link
                to="/admin/moderation/$caseId"
                params={{ caseId: action.caseId }}
                className="text-xs font-bold text-brand hover:underline"
              >
                {t("moderation.log.viewCase")}
              </Link>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
            <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
              <span className="shrink-0">{t("moderation.log.by")}</span>
              <UserCell user={action.moderator} fallback={t("common.system")} />
            </span>
            {showTarget && action.targetUser && (
              <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
                <span className="shrink-0">{t("moderation.log.against")}</span>
                <UserCell user={action.targetUser} />
              </span>
            )}
            {showTarget && action.targetWithheld && (
              <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
                <span className="shrink-0">{t("moderation.log.against")}</span>
                <span>{t("moderation.targetWithheld")}</span>
              </span>
            )}
          </div>
          {action.reason && <p className="whitespace-pre-wrap break-words">{action.reason}</p>}
          {action.note && (
            <p className="whitespace-pre-wrap break-words rounded-lg bg-surface-2 px-2.5 py-1.5 text-xs text-ink-soft">
              <span className="font-bold">{t("common.note")}: </span>
              {action.note}
            </p>
          )}
          {action.expiresAt && (
            <p className="text-xs text-ink-soft">
              {t("moderation.log.until", { time: formatDateTime(i18n.language, action.expiresAt) })}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
