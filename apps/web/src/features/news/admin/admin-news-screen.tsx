import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { feed } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { newsKeys } from "@tokuly/core/news";
import { MoreHorizontal, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Fact, Facts } from "#/components/ui/facts";
import { Held } from "#/components/ui/held";
import { Menu } from "#/components/ui/menu";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmptyState, OneColumn, Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { useStaffAccess } from "#/features/admin";
import { ConsolePage, formatDateTime, Section, ToneChip } from "#/features/admin/console";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { newsAdminClient } from "../api";
import { SourceIcon } from "../parts";
import { NEWS_TABS, type NewsTab } from "./admin-search";
import { staffErrorMessage } from "./error-message";
import { RemoveArticle } from "./remove-article";
import { SourceDialog } from "./source-dialog";

/** How long the page keeps asking for fresh fetch states after a refresh was queued. */
const WATCH_MS = 45_000;
const WATCH_INTERVAL_MS = 2000;

/**
 * `/admin/news`: the feeds articles come from (add, change, switch off,
 * remove, fetch now) and, on a tab of its own, taking a single article down.
 * Sources need the `admin` role; moderators have the article alone.
 */
export function AdminNewsScreen({ tab }: { tab: NewsTab }) {
  const { t } = useTranslation("news");
  const access = useStaffAccess();
  const navigate = useNavigate();
  const sources = access.admin && tab === "sources";
  const [adding, setAdding] = useState(false);
  const [watchUntil, setWatchUntil] = useState(0);
  const queryClient = useQueryClient();
  const refreshAll = useMutation({
    mutationFn: () => newsAdminClient().refreshNewsSources({}),
    onSuccess: (response) => {
      toast.success(t("staff.sources.refreshQueued", { count: response.queuedCount }));
      setWatchUntil(Date.now() + WATCH_MS);
      return queryClient.invalidateQueries({ queryKey: newsKeys.admin.sources });
    },
    onError: (error) => toast.error(staffErrorMessage(error)),
  });

  return (
    <ConsolePage
      title={t("staff.title")}
      actions={
        sources && (
          <>
            <Button
              size="sm"
              variant="secondary"
              icon={<RefreshCw className="size-4" />}
              givesWords
              loading={refreshAll.isPending}
              onClick={() => refreshAll.mutate()}
            >
              {t("staff.sources.refreshAll")}
            </Button>
            <NewButton onClick={() => setAdding(true)}>{t("staff.sources.add")}</NewButton>
          </>
        )
      }
    >
      {access.admin && (
        <Tabs<NewsTab>
          className="mb-4"
          value={tab}
          onChange={(next) =>
            navigate({
              to: "/admin/news",
              search: { tab: next === "sources" ? undefined : next },
              replace: true,
            })
          }
          items={NEWS_TABS.map((value) => ({ value, label: t(`staff.tabs.${value}`) }))}
        />
      )}
      {sources ? (
        <Sources
          watchUntil={watchUntil}
          onWatch={() => setWatchUntil(Date.now() + WATCH_MS)}
          onAdd={() => setAdding(true)}
        />
      ) : (
        <OneColumn>
          <RemoveArticle />
        </OneColumn>
      )}
      {adding && (
        <SourceDialog
          onClose={() => setAdding(false)}
          onSaved={() => setWatchUntil(Date.now() + WATCH_MS)}
        />
      )}
    </ConsolePage>
  );
}

function Sources({
  watchUntil,
  onWatch,
  onAdd,
}: {
  watchUntil: number;
  onWatch(): void;
  onAdd(): void;
}) {
  const { t, i18n } = useTranslation("news");
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<feed.ManagedNewsSource>();
  const [deleting, setDeleting] = useState<feed.ManagedNewsSource>();
  const sources = useQuery({
    queryKey: newsKeys.admin.sources,
    queryFn: () => newsAdminClient().listManagedNewsSources({}),
    // Fetches run in the background and announce nothing: follow them for a while after one was queued.
    refetchInterval: () => (Date.now() < watchUntil ? WATCH_INTERVAL_MS : false),
  });
  const refreshLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: newsKeys.admin.sources }),
      queryClient.invalidateQueries({ queryKey: newsKeys.sources }),
      queryClient.invalidateQueries({ queryKey: newsKeys.lists }),
    ]);
  const refresh = useMutation({
    mutationFn: (source: feed.ManagedNewsSource) =>
      newsAdminClient().refreshNewsSources({ sourceId: source.id }),
    onSuccess: (_response, source) => {
      toast.success(t("staff.sources.refreshOne", { name: source.name }));
      onWatch();
      return queryClient.invalidateQueries({ queryKey: newsKeys.admin.sources });
    },
    onError: (error) => toast.error(staffErrorMessage(error)),
  });
  const toggle = useMutation({
    mutationFn: (source: feed.ManagedNewsSource) =>
      newsAdminClient().updateNewsSource({ sourceId: source.id, enabled: !source.enabled }),
    onSuccess: (response) => {
      toast.success(
        t(response.source?.enabled ? "staff.sources.switchedOn" : "staff.sources.switchedOff"),
      );
      if (response.source?.enabled) onWatch();
      return refreshLists();
    },
    onError: (error) => toast.error(staffErrorMessage(error)),
  });
  const remove = useMutation({
    mutationFn: (source: feed.ManagedNewsSource) =>
      newsAdminClient().deleteNewsSource({ sourceId: source.id }),
    onSuccess: () => {
      toast.success(t("staff.sources.deleted"));
      return refreshLists();
    },
    onError: (error) => toast.error(staffErrorMessage(error)),
  });
  const list = sources.data?.sources ?? [];

  return (
    <Section
      flush
      title={t("staff.sources.title")}
      aside={
        list.length > 0 && (
          <span className="text-xs font-bold text-ink-faint tabular-nums">
            {t("staff.sources.count", { count: list.length })}
          </span>
        )
      }
    >
      {notRead(sources) ? (
        <NotRead
          query={sources}
          namespace="news"
          loading={
            <Held>
              <div className="flex flex-col gap-2 p-4" aria-busy>
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </div>
            </Held>
          }
        />
      ) : list.length === 0 ? (
        <EmptyState
          emoji="📡"
          title={t("staff.sources.empty")}
          body={t("staff.sources.emptyBody")}
          action={
            <Button icon={<Plus className="size-4" />} onClick={onAdd}>
              {t("staff.sources.add")}
            </Button>
          }
        />
      ) : (
        <ul aria-label={t("staff.sources.title")} className="divide-y-2 divide-line">
          {list.map((source) => (
            <li
              key={source.id}
              data-testid="news-source"
              className={cn("flex flex-col gap-2 px-4 py-3", !source.enabled && "bg-surface-2/50")}
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2">
                  <SourceIcon source={source} className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="min-w-0 font-black break-words">{source.name}</span>
                    {source.language && (
                      <span className="shrink-0 rounded bg-surface-2 px-1 text-[11px] font-bold text-ink-soft uppercase">
                        {source.language}
                      </span>
                    )}
                    {(source.configured || source.fromConfig) && (
                      <span
                        className="shrink-0 rounded bg-surface-2 px-1 text-[11px] font-bold text-ink-soft"
                        title={source.configured ? t("staff.sources.configuredHint") : undefined}
                      >
                        {t(
                          source.configured
                            ? "staff.sources.configured"
                            : "staff.sources.fromConfig",
                        )}
                      </span>
                    )}
                    <FetchState source={source} />
                  </p>
                  <p className="truncate font-mono text-xs text-ink-faint">{source.feedUrl}</p>
                </div>
                <Menu
                  title={source.name}
                  trigger={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t("staff.sources.menu", { name: source.name })}
                    >
                      <MoreHorizontal className="size-5" />
                    </Button>
                  }
                  actions={[
                    {
                      label: t("staff.sources.refreshNow"),
                      icon: <RefreshCw />,
                      disabled: !source.enabled,
                      onSelect: () => refresh.mutate(source),
                    },
                    {
                      label: t("staff.sources.edit"),
                      icon: <Pencil />,
                      onSelect: () => setEditing(source),
                    },
                    {
                      label: t(
                        source.enabled ? "staff.sources.switchOff" : "staff.sources.switchOn",
                      ),
                      icon: <span />,
                      onSelect: () => toggle.mutate(source),
                    },
                    {
                      label: t("staff.sources.delete"),
                      icon: <Trash2 />,
                      danger: true,
                      onSelect: () => setDeleting(source),
                    },
                  ]}
                />
              </div>
              <Facts className="pl-[3.25rem] text-sm">
                <Fact label={t("staff.sources.articles")}>
                  {formatNumber(i18n.language, source.articleCount)}
                </Fact>
                <Fact label={t("staff.sources.lastSuccess")}>
                  {formatDateTime(i18n.language, source.lastSuccessAt)}
                </Fact>
                <Fact label={t("staff.sources.nextFetch")}>
                  {formatDateTime(i18n.language, source.enabled ? source.nextFetchAt : undefined)}
                </Fact>
                {source.defaultTags.length > 0 && (
                  <Fact label={t("staff.sources.tags")}>
                    {source.defaultTags.map((tag) => `#${tag}`).join(" ")}
                  </Fact>
                )}
              </Facts>
              {source.lastError && (
                <Notice tone="danger" className="ml-[3.25rem]">
                  {source.lastError}
                  {source.consecutiveFailures > 1 &&
                    ` (${t("staff.sources.failures", { count: source.consecutiveFailures })})`}
                </Notice>
              )}
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <SourceDialog
          key={editing.id}
          source={editing}
          onClose={() => setEditing(undefined)}
          onSaved={onWatch}
        />
      )}
      <ConfirmDialog
        open={deleting !== undefined && !deleting.configured}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("staff.sources.deleteTitle", { name: deleting?.name ?? "" })}
        description={t("staff.sources.deleteBody", { count: deleting?.articleCount ?? 0 })}
        confirmLabel={t("staff.sources.delete")}
        danger
        send={async () => deleting && remove.mutateAsync(deleting)}
      />
      {/* A source the settings list is created again on every start: say why it stays, offer what works. */}
      <ConfirmDialog
        open={deleting?.configured === true}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title={t("staff.sources.configuredTitle", { name: deleting?.name ?? "" })}
        description={t("staff.sources.configuredBody")}
        confirmLabel={t(
          deleting?.enabled === false ? "staff.sources.alreadyOff" : "staff.sources.switchOff",
        )}
        confirmDisabled={deleting?.enabled === false}
        send={async () => deleting && toggle.mutateAsync(deleting)}
      />
    </Section>
  );
}

/** Where a source stands: switched off, never fetched, failing, or fine. */
function FetchState({ source }: { source: feed.ManagedNewsSource }) {
  const { t } = useTranslation("news");
  if (!source.enabled) return <ToneChip>{t("staff.sources.state.off")}</ToneChip>;
  if (source.lastError)
    return <ToneChip tone="danger">{t("staff.sources.state.failing")}</ToneChip>;
  if (!source.lastFetchedAt)
    return <ToneChip tone="info">{t("staff.sources.state.waiting")}</ToneChip>;
  return <ToneChip tone="good">{t("staff.sources.state.ok")}</ToneChip>;
}
