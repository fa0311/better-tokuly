import { community } from "@tokuly/api";
import {
  can,
  LOG_ACTION_KEYS,
  LOG_ACTIONS,
  loggedContent,
  pseudonymName,
} from "@tokuly/core/community";
import { History } from "lucide-react";
import { useState } from "react";
import { useHandleOf, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { useTranslation } from "#/lib/use-translation";
import { NS, useModerationLog } from "../api";
import { ContentHistoryDialog } from "../mod-dialogs";
import { useWhen } from "../parts";

const M = community.ModerationAction;

/** The moderation log, newest first: who did what to whom (never who wrote an anonymous post). */
export function LogSection({ community: c }: { community: community.Community }) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const when = useWhen();
  const [action, setAction] = useState<community.ModerationAction>(M.UNSPECIFIED);
  const [history, setHistory] = useState<community.ContentRef["content"]>();
  const log = useModerationLog(c.id, action);
  const canRead = can(c, community.Permission.MODERATE_CONTENT);
  return (
    <div className="flex flex-col gap-3">
      <SelectField
        label={t("log.filter")}
        value={String(action)}
        onChange={(next) => setAction(Number(next))}
        options={[
          { value: String(M.UNSPECIFIED), label: t("log.all") },
          ...LOG_ACTIONS.map((value) => ({
            value: String(value),
            label: t(`log.action.${LOG_ACTION_KEYS[value]}`),
          })),
        ]}
      />
      {log.isPending ? (
        <Skeleton className="h-40" />
      ) : log.isLoadingError ? (
        <LoadFailed error={log.error} retry={() => void log.refetch()} namespace={NS} />
      ) : log.items?.length === 0 ? (
        <EmptyState emoji="📒" title={t("log.empty")} />
      ) : (
        <ol className="flex flex-col gap-2">
          {log.items?.map((entry) => {
            const content = loggedContent(entry);
            const target = entry.targetPseudonym
              ? pseudonymName(entry.targetPseudonym, i18n.language)
              : entry.targetUser
                ? handleOf({ user: entry.targetUser })
                : "";
            const details = Object.entries(entry.details);
            return (
              <li key={entry.id} className="rounded-card bg-surface p-3.5">
                <p className="font-bold">
                  {t(`log.action.${LOG_ACTION_KEYS[entry.action] ?? "other"}`)}
                </p>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {entry.actor
                    ? entry.siteModeration
                      ? t("log.bySite", { name: nameOf({ user: entry.actor }) })
                      : t("log.by", { name: nameOf({ user: entry.actor }) })
                    : t("log.automatic")}
                  {target && ` → ${target}`}
                </p>
                {entry.reason && (
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">
                    {t("log.reason", { reason: entry.reason })}
                  </p>
                )}
                {details.length > 0 && (
                  <p className="mt-1 break-words text-xs text-ink-faint">
                    {details.map(([key, value]) => `${key}: ${value}`).join(" · ")}
                  </p>
                )}
                <div className="mt-1 flex items-center gap-2">
                  <time className="flex-1 text-xs text-ink-faint">
                    {when(Number(entry.createdAt?.seconds ?? 0n) * 1000)}
                  </time>
                  {canRead && content.case && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<History className="size-4" />}
                      onClick={() => setHistory(content)}
                    >
                      {t("history.action")}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
          <LoadMore query={log} />
        </ol>
      )}
      <ContentHistoryDialog content={history} onClose={() => setHistory(undefined)} />
    </div>
  );
}
