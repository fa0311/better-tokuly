import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { admin, toDate } from "@tokuly/api";
import { byteSize } from "@tokuly/core/format/bytes";
import type { i18n as I18n } from "i18next";
import { CircleAlert, CircleArrowUp, CircleCheck, RefreshCw } from "lucide-react";
import { Fragment } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { StatTile, StatTiles } from "#/components/ui/facts";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { cn } from "#/lib/cn";
import { compactDuration } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { ADMIN_NAMESPACES, ADMIN_SECTIONS } from "#/seams/admin";
import { systemClient } from "../api";
import { formatCompact, formatCount, formatDateTime } from "../format";
import { useStaffAccess } from "../roles";
import { ConsolePage, Section } from "../ui/console-page";
import { ToneChip } from "../ui/tone";
import { type BarDatum, BarList } from "./charts";

/** `/admin`: the operations dashboard for admins, a signpost for other staff. */
export function DashboardScreen() {
  return useStaffAccess().admin ? <Dashboard /> : <StaffHome />;
}

function Dashboard() {
  const { t, i18n } = useTranslation("admin");
  const stats = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => systemClient().getServerStats({}),
    staleTime: 0,
  });
  const data = stats.data;

  return (
    <ConsolePage
      title={t("dashboard.title")}
      actions={
        <>
          {data?.generatedAt && (
            <span className="hidden text-xs text-ink-faint sm:inline">
              {t("dashboard.generatedAt", {
                time: formatDateTime(i18n.language, data.generatedAt),
              })}
            </span>
          )}
          <Button
            size="sm"
            variant="secondary"
            icon={<RefreshCw className="size-4" />}
            loading={stats.isFetching}
            onClick={() => stats.refetch()}
          >
            {t("common.refresh")}
          </Button>
        </>
      }
    >
      {notRead(stats) || !data ? (
        <NotRead query={stats} namespace="admin" loading={<DashboardSkeleton />} />
      ) : (
        // A refresh keeps the previous numbers on screen, dimmed, until the new ones arrive.
        <div
          className={cn("flex flex-col gap-4 transition-opacity", stats.isFetching && "opacity-60")}
        >
          {data.mailCaught && <MailCaughtBlock />}
          {data.newerRelease && (
            <NewerReleaseBlock running={data.runningVersion} release={data.newerRelease} />
          )}
          <AlertsBlock source={data.alertSource} alerts={data.alerts} />
          <UsersBlock users={data.users} />
          <SignupsBlock days={data.users?.signupsByDay ?? []} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ModerationBlock moderation={data.moderation} />
            <DependenciesBlock dependencies={data.dependencies} />
          </div>
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <ContentBlock content={data.content} />
            <QueuesBlock queues={data.queues} />
          </div>
          <StorageBlock storage={data.storage} />
          {data.runningVersion && (
            <p className="text-xs text-ink-faint">
              {t("dashboard.release.running", { version: data.runningVersion })}
            </p>
          )}
        </div>
      )}
    </ConsolePage>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
    </div>
  );
}

function UsersBlock({ users }: { users?: admin.UserStats }) {
  const { t, i18n } = useTranslation("admin");
  if (!users) return null;
  const total = Number(users.total);
  const activity: BarDatum[] = [
    { key: "today", label: t("dashboard.users.activeToday"), value: Number(users.activeToday) },
    { key: "7d", label: t("dashboard.users.active7d"), value: Number(users.active7d) },
    { key: "30d", label: t("dashboard.users.active30d"), value: Number(users.active30d) },
  ].map((row) => ({
    ...row,
    display: formatCount(i18n.language, row.value),
    detail: t("dashboard.users.shareOfAccounts", {
      share: total > 0 ? Math.round((row.value / total) * 100) : 0,
    }),
  }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <StatTiles>
        <StatTile
          label={t("dashboard.users.total")}
          value={formatCompact(i18n.language, users.total)}
          detail={t("dashboard.users.totalDetail", {
            total: formatCount(i18n.language, users.total),
          })}
        />
        <StatTile
          label={t("dashboard.users.newToday")}
          value={formatCount(i18n.language, users.newToday)}
        />
        <StatTile
          label={t("dashboard.users.new7d")}
          value={formatCount(i18n.language, users.new7d)}
        />
        <StatTile
          label={t("dashboard.users.sessions")}
          value={formatCount(i18n.language, users.activeSessions)}
        />
        <StatTile
          label={t("dashboard.users.verified")}
          value={formatCount(i18n.language, users.verified)}
        />
        <StatTile
          label={t("dashboard.users.suspended")}
          value={formatCount(i18n.language, users.suspended)}
        />
        <StatTile
          label={t("dashboard.users.deletionScheduled")}
          value={formatCount(i18n.language, users.deletionScheduled)}
        />
      </StatTiles>
      <Section
        title={t("dashboard.users.activity")}
        aside={<span className="text-xs text-ink-faint">{t("dashboard.users.activityHint")}</span>}
      >
        <div className="py-2">
          <BarList label={t("dashboard.users.activity")} data={activity} max={Math.max(total, 1)} />
        </div>
      </Section>
    </div>
  );
}

/** Mail stays in the catcher while people can reach the server: nobody gets their mails. */
function MailCaughtBlock() {
  const { t } = useTranslation("admin");
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border-2 border-danger bg-surface px-4 py-3 text-sm"
    >
      <CircleAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{t("dashboard.mailCaught.title")}</span>
        <span className="block text-ink-soft">{t("dashboard.mailCaught.body")}</span>
      </span>
    </div>
  );
}

/** A newer Tokuly than the one that runs here, with its notes; louder when it fixes a vulnerability. */
function NewerReleaseBlock({
  running,
  release,
}: {
  running: string;
  release: admin.ServerRelease;
}) {
  const { t } = useTranslation("admin");
  const Icon = release.security ? CircleAlert : CircleArrowUp;
  return (
    <div
      role={release.security ? "alert" : undefined}
      className={cn(
        "flex items-start gap-3 rounded-2xl border-2 bg-surface px-4 py-3 text-sm",
        release.security ? "border-danger" : "border-line",
      )}
    >
      <Icon
        className={cn("mt-0.5 size-5 shrink-0", release.security ? "text-danger" : "text-brand")}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="font-bold">
          {t(release.security ? "dashboard.release.security" : "dashboard.release.newer", {
            version: release.version,
          })}
        </p>
        <p className="text-ink-soft">
          {t(release.security ? "dashboard.release.securityBody" : "dashboard.release.newerBody", {
            version: running,
          })}
        </p>
        <a
          href={release.notesUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-block font-bold text-brand hover:underline"
        >
          {t("dashboard.release.notes")}
        </a>
      </div>
    </div>
  );
}

/** Sign-ups of the last fourteen days with how many confirmed their address, newest first. */
function SignupsBlock({ days }: { days: admin.SignupDay[] }) {
  const { t, i18n } = useTranslation("admin");
  if (days.length === 0) return null;
  const data: BarDatum[] = days
    .map((day) => {
      const signedUp = formatCount(i18n.language, day.signedUp);
      const confirmed = formatCount(i18n.language, day.confirmed);
      const [, month, date] = day.day.split("-");
      return {
        key: day.day,
        label: `${Number(month)}/${Number(date)}`,
        value: Number(day.signedUp),
        display: t("dashboard.signups.row", { signedUp, confirmed }),
        detail: t("dashboard.signups.detail", { signedUp, confirmed }),
      };
    })
    .reverse();
  return (
    <Section
      title={t("dashboard.signups.title")}
      aside={<span className="text-xs text-ink-faint">{t("dashboard.signups.hint")}</span>}
    >
      <div className="py-2">
        <BarList label={t("dashboard.signups.title")} data={data} />
      </div>
    </Section>
  );
}

function ModerationBlock({ moderation }: { moderation?: admin.ModerationStats }) {
  const { t, i18n } = useTranslation("admin");
  const open = moderation?.openCases ?? 0n;
  const appeals = Number(moderation?.openAppeals ?? 0n);
  const oldest = toDate(moderation?.oldestOpenCaseAt);
  return (
    <Section
      title={t("dashboard.moderation.title")}
      aside={
        <Link to="/admin/moderation" className="text-xs font-bold text-brand hover:underline">
          {t("dashboard.moderation.openQueue")}
        </Link>
      }
    >
      <StatTiles className="p-3">
        <StatTile
          label={t("dashboard.moderation.openCases")}
          value={formatCount(i18n.language, open)}
          alert={open > 0n}
        />
        <StatTile
          label={t("dashboard.moderation.unassigned")}
          value={formatCount(i18n.language, moderation?.unassignedCases ?? 0n)}
        />
        <StatTile
          label={t("dashboard.moderation.reports24h")}
          value={formatCount(i18n.language, moderation?.reports24h ?? 0n)}
        />
        <StatTile
          label={t("dashboard.moderation.resolved7d")}
          value={formatCount(i18n.language, moderation?.resolved7d ?? 0n)}
        />
      </StatTiles>
      <p className="border-t-2 border-line px-4 py-2.5 text-sm text-ink-soft">
        {oldest
          ? t("dashboard.moderation.oldest", {
              age: compactDuration(i18n.language, Date.now() - oldest.getTime()),
            })
          : t("dashboard.moderation.queueEmpty")}
        {appeals > 0 && (
          <Link to="/admin/appeals" className="mt-1 block font-bold text-brand hover:underline">
            {t("dashboard.moderation.openAppeals", { count: appeals })}
          </Link>
        )}
      </p>
    </Section>
  );
}

/**
 * What the monitoring stack reports as wrong right now. Absent when the server has no
 * Alertmanager to ask; the alerts' own words are the rules' (English).
 */
function AlertsBlock({
  source,
  alerts,
}: {
  source: admin.AlertSource;
  alerts: admin.ServerAlert[];
}) {
  const { t, i18n } = useTranslation("admin");
  if (source !== admin.AlertSource.REACHABLE && source !== admin.AlertSource.UNREACHABLE) {
    return null;
  }
  const unreachable = source === admin.AlertSource.UNREACHABLE;
  return (
    <Section
      title={t("dashboard.alerts.title")}
      aside={
        <ToneChip tone={unreachable ? "warn" : alerts.length ? "danger" : "good"}>
          {unreachable
            ? t("dashboard.alerts.unknown")
            : alerts.length
              ? t("dashboard.alerts.firing", { count: alerts.length })
              : t("dashboard.alerts.none")}
        </ToneChip>
      }
    >
      {unreachable ? (
        <p className="px-4 py-2.5 text-sm text-ink-soft">{t("dashboard.alerts.unreachable")}</p>
      ) : alerts.length === 0 ? (
        <p className="px-4 py-2.5 text-sm text-ink-soft">{t("dashboard.alerts.quiet")}</p>
      ) : (
        <ul className="divide-y divide-line">
          {alerts.map((alert) => {
            const started = toDate(alert.startedAt);
            const critical = alert.severity === "critical";
            return (
              <li
                key={`${alert.name}:${alert.summary}:${started?.getTime() ?? 0}`}
                className="flex items-start gap-3 px-4 py-2.5 text-sm"
              >
                <CircleAlert
                  className={cn("mt-0.5 size-5 shrink-0", critical ? "text-danger" : "text-sun")}
                  aria-hidden
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{alert.summary || alert.name}</span>
                  {alert.description && (
                    <span className="block text-xs text-ink-soft">{alert.description}</span>
                  )}
                </span>
                <span className="shrink-0 text-right text-xs text-ink-soft">
                  <span className="block font-bold">
                    {critical ? t("dashboard.alerts.critical") : t("dashboard.alerts.warning")}
                  </span>
                  {started && (
                    <span className="block tabular-nums">
                      {t("dashboard.alerts.since", {
                        age: compactDuration(i18n.language, Date.now() - started.getTime()),
                      })}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

function DependenciesBlock({ dependencies }: { dependencies: admin.DependencyStatus[] }) {
  const { t, i18n } = useTranslation("admin");
  const down = dependencies.filter((dependency) => !dependency.reachable).length;
  return (
    <Section
      title={t("dashboard.dependencies.title")}
      aside={
        <ToneChip tone={down ? "danger" : "good"}>
          {down
            ? t("dashboard.dependencies.someDown", { count: down })
            : t("dashboard.dependencies.allUp")}
        </ToneChip>
      }
    >
      <ul className="divide-y divide-line">
        {dependencies.map((dependency) => (
          <li key={dependency.name}>
            <Row
              leading={
                dependency.reachable ? (
                  <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
                ) : (
                  <CircleAlert className="size-5 shrink-0 text-danger" aria-hidden />
                )
              }
              title={dependency.name}
              note={
                !dependency.reachable &&
                dependency.detail && <span className="text-danger">{dependency.detail}</span>
              }
              trailing={
                <>
                  <span className="text-xs font-bold text-ink-soft">
                    {dependency.reachable
                      ? t("dashboard.dependencies.up")
                      : t("dashboard.dependencies.down")}
                  </span>
                  <span className="w-16 text-right text-sm tabular-nums text-ink-soft">
                    {t("dashboard.dependencies.latency", {
                      ms: formatCount(i18n.language, dependency.latencyMs),
                    })}
                  </span>
                </>
              }
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/**
 * What the object store holds, by kind of key, with each kind's growth per day. Absent until
 * the worker has measured once.
 */
function StorageBlock({ storage }: { storage: admin.StorageUsage[] }) {
  const { t, i18n } = useTranslation("admin");
  if (storage.length === 0) return null;
  const total = storage.reduce((sum, row) => sum + row.bytes, 0n);
  const growth = storage.some((row) => row.growthBytesPerDay !== undefined)
    ? storage.reduce((sum, row) => sum + (row.growthBytesPerDay ?? 0n), 0n)
    : undefined;
  const perDay = (bytes: bigint) =>
    t("dashboard.storage.perDay", {
      sign: bytes < 0n ? "−" : "+",
      size: byteSize(bytes < 0n ? -bytes : bytes, i18n.language),
    });
  const rows: BarDatum[] = storage.map((row) => {
    const name = `${row.bucket}/${row.kind}`;
    return {
      key: name,
      label: i18n.exists(`admin:dashboard.storage.kinds.${row.kind}`)
        ? t(`dashboard.storage.kinds.${row.kind}`)
        : row.kind,
      value: Number(row.bytes),
      display:
        row.growthBytesPerDay === undefined
          ? byteSize(row.bytes, i18n.language)
          : `${byteSize(row.bytes, i18n.language)} (${perDay(row.growthBytesPerDay)})`,
      detail: t("dashboard.storage.detail", {
        name,
        count: Number(row.objects),
        formatted: formatCount(i18n.language, row.objects),
      }),
    };
  });
  return (
    <Section
      title={t("dashboard.storage.title")}
      aside={
        <span className="text-xs text-ink-faint">
          {growth === undefined
            ? t("dashboard.storage.total", { size: byteSize(total, i18n.language) })
            : t("dashboard.storage.totalWithGrowth", {
                size: byteSize(total, i18n.language),
                growth: perDay(growth),
              })}
          {storage[0]?.measuredAt &&
            ` · ${t("dashboard.storage.measuredAt", { time: formatDateTime(i18n.language, storage[0].measuredAt) })}`}
        </span>
      }
    >
      <div className="py-2">
        <BarList label={t("dashboard.storage.title")} data={rows} />
      </div>
    </Section>
  );
}

function ContentBlock({ content }: { content: admin.ContentCount[] }) {
  const { t, i18n } = useTranslation("admin");
  const ranked: BarDatum[] = [...content]
    .sort((a, b) => Number(b.count - a.count))
    .map((entry) => ({
      key: entry.name,
      label: i18n.exists(`admin:dashboard.content.names.${entry.name}`)
        ? t(`dashboard.content.names.${entry.name}`)
        : entry.name,
      value: Number(entry.count),
      display: `${entry.approximate ? "≈" : ""}${formatCount(i18n.language, entry.count)}`,
      detail: entry.approximate ? t("dashboard.content.approximate") : entry.name,
    }));
  return (
    <Section
      title={t("dashboard.content.title")}
      aside={<span className="text-xs text-ink-faint">{t("dashboard.content.hint")}</span>}
    >
      <div className="py-2">
        <BarList label={t("dashboard.content.title")} data={ranked} />
      </div>
    </Section>
  );
}

function QueuesBlock({ queues }: { queues?: admin.QueueStats }) {
  const { t, i18n } = useTranslation("admin");
  if (!queues) return null;
  const outboxAge = Number(queues.outboxOldestAgeSeconds);
  return (
    <Section title={t("dashboard.queues.title")}>
      <StatTiles className="p-3">
        <StatTile
          label={t("dashboard.queues.outboxPending")}
          value={formatCount(i18n.language, queues.outboxPending)}
          alert={queues.outboxPending > 100n}
        />
        <StatTile
          label={t("dashboard.queues.outboxOldest")}
          value={queues.outboxPending > 0n ? compactDuration(i18n.language, outboxAge * 1000) : "—"}
        />
      </StatTiles>
      <div className="flex flex-col">
        {queues.streams.map((stream) => (
          <StreamTable key={stream.name} stream={stream} />
        ))}
      </div>
    </Section>
  );
}

/** How long ago an event was published, or a dash when there is none. */
function waited(since: Parameters<typeof toDate>[0], i18n: I18n): string {
  const at = toDate(since);
  return at ? compactDuration(i18n.language, Date.now() - at.getTime()) : "—";
}

/** One event stream and how far each of its consumers is behind. */
function StreamTable({ stream }: { stream: admin.StreamStats }) {
  const { t, i18n } = useTranslation("admin");
  const lag = stream.consumers.reduce((sum, consumer) => sum + consumer.pending, 0n);
  return (
    <div className="border-t-2 border-line">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 pt-3 pb-1">
        <Heading level={3}>{stream.name}</Heading>
        <span className="text-xs text-ink-soft">
          {t("dashboard.queues.streamSize", {
            count: Number(stream.messages),
            messages: formatCount(i18n.language, stream.messages),
            bytes: byteSize(stream.bytes),
          })}
        </span>
        <span className="flex-1" />
        <ToneChip tone={lag > 0n ? "warn" : "neutral"}>
          {lag > 0n
            ? t("dashboard.queues.lagging", { lag: formatCount(i18n.language, lag) })
            : t("dashboard.queues.caughtUp")}
        </ToneChip>
      </div>
      {stream.consumers.length === 0 ? (
        <p className="px-4 pb-3 text-sm text-ink-faint">{t("dashboard.queues.noConsumers")}</p>
      ) : (
        <div className="mb-2 overflow-x-auto">
          <table
            className="w-full text-sm"
            aria-label={t("dashboard.queues.consumersOf", { stream: stream.name })}
          >
            <thead>
              <tr className="text-xs text-ink-faint">
                <th scope="col" className="px-4 py-1 text-left font-bold">
                  {t("dashboard.queues.consumer")}
                </th>
                <th scope="col" className="px-2 py-1 text-right font-bold">
                  {t("dashboard.queues.pending")}
                </th>
                <th scope="col" className="px-2 py-1 text-right font-bold">
                  {t("dashboard.queues.ackPending")}
                </th>
                <th scope="col" className="px-2 py-1 text-right font-bold">
                  {t("dashboard.queues.redelivered")}
                </th>
                <th scope="col" className="py-1 pr-4 pl-2 text-right font-bold">
                  {t("dashboard.queues.oldest")}
                </th>
              </tr>
            </thead>
            <tbody>
              {stream.consumers.map((consumer) => (
                <Fragment key={consumer.name}>
                  <tr className="hover:bg-surface-2">
                    <th
                      scope="row"
                      className="max-w-0 truncate px-4 py-1 text-left font-normal text-ink-soft"
                    >
                      {consumer.name}
                    </th>
                    <td
                      className={cn(
                        "px-2 py-1 text-right tabular-nums",
                        consumer.pending > 0n && "font-black",
                      )}
                    >
                      {formatCount(i18n.language, consumer.pending)}
                    </td>
                    <td className="px-2 py-1 text-right tabular-nums">
                      {formatCount(i18n.language, consumer.ackPending)}
                    </td>
                    <td
                      className={cn(
                        "px-2 py-1 text-right tabular-nums",
                        consumer.redelivered > 0n && "font-black text-danger",
                      )}
                    >
                      {formatCount(i18n.language, consumer.redelivered)}
                    </td>
                    <td className="py-1 pr-4 pl-2 text-right tabular-nums">
                      {waited(consumer.oldestAt, i18n)}
                    </td>
                  </tr>
                  {consumer.blocked.map((blocked) => (
                    <tr key={blocked.partition}>
                      <td colSpan={5} className="px-4 pb-1 text-xs break-all text-danger">
                        {t("dashboard.queues.blocked", {
                          partition: blocked.partition,
                          event: blocked.eventId,
                          topic: blocked.topic,
                          age: waited(blocked.since, i18n),
                        })}
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Staff without the admin role see no server numbers: point them at what they can open. */
function StaffHome() {
  const { t } = useTranslation("admin");
  const { t: name } = useTranslation(ADMIN_NAMESPACES, { useSuspense: false });
  const access = useStaffAccess();
  const sections = ADMIN_SECTIONS.filter((item) => item.to !== "/admin" && access[item.needs]);
  return (
    <ConsolePage title={t("title")}>
      <div className="mx-auto max-w-2xl">
        <p className="text-2xl font-black">{t("home.greeting")}</p>
        <p className="mt-1 text-sm text-ink-soft">
          {t(access.moderator ? "home.moderatorLead" : "home.staffLead")}
        </p>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {sections.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="pressable sticker flex h-24 flex-col justify-between rounded-card bg-surface p-4"
                >
                  <span className="grid size-9 place-items-center rounded-xl border-2 border-ink bg-coral text-[#17122b]">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-black">{name(item.label)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </ConsolePage>
  );
}
