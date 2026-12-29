import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { admin, toMillis } from "@tokuly/api";
import { shownName } from "@tokuly/core/hosts";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { LoadMore } from "#/components/ui/load-more";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { accessBlockClient } from "../api";
import { formatCount, formatDateTime } from "../format";
import { ActionDialog } from "../ui/action-dialog";
import { ConsolePage } from "../ui/console-page";
import { type Column, DataTable } from "../ui/data-table";
import { RowsSkeleton } from "../ui/states";
import { ToneChip } from "../ui/tone";
import { UserCell } from "../ui/user";
import type { AccessBlocksSearch } from "./access-blocks-search";
import { CreateBlockDialog } from "./create-block-dialog";

/** `/admin/blocks`: which addresses and mail domains may not sign up (or in), and what each stopped. */
export function AccessBlocksScreen({ search }: { search: AccessBlocksSearch }) {
  const { t, i18n } = useTranslation("admin");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const ended = search.ended ?? false;
  const [creating, setCreating] = useState(false);
  const [lifting, setLifting] = useState<admin.AccessBlock | null>(null);

  const blocks = useInfiniteQuery({
    queryKey: ["admin", "accessBlocks", ended],
    queryFn: ({ pageParam }) =>
      accessBlockClient().listAccessBlocks({ ended, page: { cursor: pageParam, limit: 50 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const rows = blocks.data?.pages.flatMap((page) => page.blocks) ?? [];

  const lift = useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) =>
      accessBlockClient().liftAccessBlock({ id, note }),
    onSuccess: () => {
      toast.success(t("accessBlocks.toast.lifted"));
      setLifting(null);
      return queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  const columns: Column<admin.AccessBlock>[] = [
    {
      key: "target",
      header: t("accessBlocks.columns.target"),
      card: "title",
      className: "w-1/4",
      cell: (row) => (
        <span className="flex min-w-0 flex-col items-start">
          <code
            className={cn(
              "font-mono font-bold",
              // A domain can be long; an address is read as one.
              row.kind === admin.AccessBlockKind.MAIL_DOMAIN
                ? "[overflow-wrap:anywhere]"
                : "whitespace-nowrap",
            )}
          >
            {shownName(row.target)}
          </code>
          <span className="text-xs font-normal whitespace-nowrap text-ink-soft">
            {t(
              row.kind === admin.AccessBlockKind.MAIL_DOMAIN
                ? "accessBlocks.kinds.domain"
                : "accessBlocks.kinds.network",
            )}
          </span>
          <ToneChip className="mt-1" tone={row.coversSignIn ? "danger" : "warn"}>
            {t(row.coversSignIn ? "accessBlocks.covers.both" : "accessBlocks.covers.signUp")}
          </ToneChip>
        </span>
      ),
    },
    {
      key: "reason",
      header: t("common.reasonShort"),
      className: "w-1/5",
      cell: (row) => (
        <span className="line-clamp-3 [overflow-wrap:anywhere]" title={row.reason || undefined}>
          {row.fromSuspension ? t("accessBlocks.fromSuspension") : row.reason}
        </span>
      ),
    },
    {
      key: "stopped",
      header: t("accessBlocks.columns.stopped"),
      cell: (row) => <Stopped block={row} />,
    },
    {
      key: "created",
      header: t("accessBlocks.columns.created"),
      cell: (row) => (
        <span className="flex min-w-0 flex-col items-start gap-1">
          <UserCell user={row.createdBy} fallback={t("common.deletedUser")} />
          <span className="text-xs whitespace-nowrap text-ink-soft">
            {formatDateTime(i18n.language, row.createdAt)}
          </span>
        </span>
      ),
    },
    {
      key: "ends",
      header: t(ended ? "accessBlocks.columns.ended" : "accessBlocks.columns.ends"),
      cell: (row) =>
        row.liftedAt ? (
          <span className="flex min-w-0 flex-col items-start gap-1">
            <UserCell user={row.liftedBy} fallback={t("accessBlocks.liftedFromServer")} />
            <span className="text-xs whitespace-nowrap text-ink-soft">
              {t("accessBlocks.liftedAt", { time: formatDateTime(i18n.language, row.liftedAt) })}
            </span>
          </span>
        ) : (
          <span>
            {row.expiresAt
              ? formatDateTime(i18n.language, row.expiresAt)
              : t("accessBlocks.untilLifted")}
          </span>
        ),
    },
  ];
  if (!ended)
    columns.push({
      key: "lift",
      header: "",
      card: "bare",
      className: "w-px",
      cell: (row) => (
        <Button
          size="sm"
          variant="secondary"
          aria-label={t("accessBlocks.lift.open", { target: shownName(row.target) })}
          onClick={() => setLifting(row)}
        >
          {t("accessBlocks.lift.confirm")}
        </Button>
      ),
    });

  return (
    <ConsolePage
      title={t("accessBlocks.title")}
      actions={
        <NewButton onClick={() => setCreating(true)}>{t("accessBlocks.create.open")}</NewButton>
      }
    >
      <div className="flex min-w-0 flex-col items-stretch gap-3">
        <p className="text-sm text-ink-soft">{t("accessBlocks.intro")}</p>
        <div>
          <ChoiceChips<"active" | "ended">
            label={t("common:choose.show")}
            value={ended ? "ended" : "active"}
            onChange={(value) =>
              navigate({
                to: "/admin/blocks",
                search: { ended: value === "ended" ? true : undefined },
                replace: true,
              })
            }
            options={[
              { value: "active", label: t("accessBlocks.tabs.active") },
              { value: "ended", label: t("accessBlocks.tabs.ended") },
            ]}
          />
        </div>
        {notRead(blocks) ? (
          <NotRead query={blocks} namespace="admin" loading={<RowsSkeleton />} />
        ) : rows.length === 0 ? (
          <EmptyState
            emoji="🚪"
            title={t(ended ? "accessBlocks.emptyEnded" : "accessBlocks.empty")}
            body={ended ? undefined : t("accessBlocks.emptyBody")}
          />
        ) : (
          <>
            <DataTable
              label={t("accessBlocks.title")}
              columns={columns}
              rows={rows}
              rowKey={(row) => row.id}
            />
            <LoadMore query={blocks} />
          </>
        )}
      </div>

      <CreateBlockDialog open={creating} onOpenChange={setCreating} />
      <ActionDialog
        open={lifting !== null}
        onOpenChange={(open) => !open && setLifting(null)}
        title={t("accessBlocks.lift.title", { target: shownName(lifting?.target ?? "") })}
        description={t("accessBlocks.lift.description")}
        confirmLabel={t("accessBlocks.lift.confirm")}
        onConfirm={async ({ note }) => {
          if (lifting) await lift.mutateAsync({ id: lifting.id, note });
        }}
      />
    </ConsolePage>
  );
}

/** How many attempts a block met, by what was tried; what was typed is not kept. */
function Stopped({ block }: { block: admin.AccessBlock }) {
  const { t, i18n } = useTranslation("admin");
  const counts = [
    ["accessBlocks.stopped.signUps", block.signUpsStopped],
    ["accessBlocks.stopped.signIns", block.signInsStopped],
    ["accessBlocks.stopped.mailChanges", block.mailChangesStopped],
  ] as const;
  const some = counts.filter(([, count]) => count > 0n);
  if (some.length === 0)
    return <span className="text-ink-faint">{t("accessBlocks.stopped.none")}</span>;
  return (
    <span className="flex flex-col text-xs">
      {some.map(([key, count]) => (
        <span key={key} className="font-bold tabular-nums">
          {t(key, { count: Number(count), shown: formatCount(i18n.language, count) })}
        </span>
      ))}
      {block.lastStoppedAt && (
        <span title={formatDateTime(i18n.language, block.lastStoppedAt)} className="text-ink-soft">
          {t("accessBlocks.stopped.last", { age: compactAge(i18n, toMillis(block.lastStoppedAt)) })}
        </span>
      )}
    </span>
  );
}
