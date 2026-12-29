import { useInfiniteQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { type admin, toMillis } from "@tokuly/api";
import { RefreshCw } from "lucide-react";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { appealClient } from "../api";
import { formatDateTime } from "../format";
import { ActionChip } from "../moderation/parts";
import { ConsolePage } from "../ui/console-page";
import { type Column, DataTable } from "../ui/data-table";
import { RowsSkeleton } from "../ui/states";
import { UserCell } from "../ui/user";
import { AppealChip } from "./parts";

/** `/admin/appeals`: the appeals against decisions, the longest waiting first; or the answered ones. */
export function AppealsScreen({ answered }: { answered: boolean }) {
  const { t, i18n } = useTranslation("admin");
  const navigate = useNavigate();
  const list = useInfiniteQuery({
    queryKey: ["admin", "appeals", answered],
    queryFn: ({ pageParam }) =>
      appealClient().listAppeals({ answered, page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const appeals = list.data?.pages.flatMap((page) => page.appeals) ?? [];

  const columns: Column<admin.Appeal>[] = [
    {
      key: "decision",
      header: t("appeals.columns.decision"),
      card: "title",
      cell: (row) => (
        <span className="flex min-w-0 flex-col items-start gap-1">
          <Link
            to="/admin/appeals/$appealId"
            params={{ appealId: row.id }}
            search={answered ? { status: "answered" } : {}}
            className="line-clamp-2 font-bold hover:underline"
          >
            {row.action?.subjectTitle || row.action?.reason || t("moderation.untitled")}
          </Link>
          {row.action && <ActionChip kind={row.action.kind} />}
        </span>
      ),
    },
    {
      key: "appellant",
      header: t("appeals.columns.appellant"),
      cell: (row) => (
        <UserCell
          user={row.appellant}
          fallback={row.action?.targetWithheld ? t("moderation.targetWithheld") : undefined}
        />
      ),
    },
    {
      key: "decidedBy",
      header: t("appeals.columns.decidedBy"),
      cell: (row) => <UserCell user={row.action?.moderator} fallback={t("common.system")} />,
    },
    {
      key: "state",
      header: t("appeals.columns.state"),
      card: "bare",
      cell: (row) => (
        <span className="flex flex-col items-start gap-1">
          <AppealChip state={row.state} outcome={row.outcome} />
          <span
            title={formatDateTime(i18n.language, answered ? row.answeredAt : row.createdAt)}
            className="text-xs whitespace-nowrap text-ink-soft"
          >
            {compactAge(i18n, toMillis(answered ? row.answeredAt : row.createdAt))}
          </span>
        </span>
      ),
    },
  ];

  return (
    <ConsolePage
      title={t("appeals.title")}
      actions={
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={t("common.refresh")}
          loading={list.isRefetching}
          icon={<RefreshCw className="size-4" />}
          onClick={() => list.refetch()}
        />
      }
    >
      <ChoiceChips<"open" | "answered">
        label={t("common:choose.show")}
        className="mb-3"
        value={answered ? "answered" : "open"}
        onChange={(status) =>
          navigate({
            to: "/admin/appeals",
            search: { status: status === "answered" ? "answered" : undefined },
            replace: true,
          })
        }
        options={[
          { value: "open", label: t("appeals.open") },
          { value: "answered", label: t("appeals.answered") },
        ]}
      />
      {notRead(list) ? (
        <NotRead query={list} namespace="admin" loading={<RowsSkeleton />} />
      ) : appeals.length === 0 ? (
        <EmptyState
          emoji={answered ? "🗂️" : "🕊️"}
          title={t(answered ? "appeals.emptyAnswered" : "appeals.emptyOpen")}
        />
      ) : (
        <>
          <DataTable
            label={t("appeals.title")}
            columns={columns}
            rows={appeals}
            rowKey={(row) => row.id}
            onRowClick={(row) =>
              navigate({
                to: "/admin/appeals/$appealId",
                params: { appealId: row.id },
                search: answered ? { status: "answered" } : {},
              })
            }
          />
          <LoadMore query={list} />
        </>
      )}
    </ConsolePage>
  );
}
