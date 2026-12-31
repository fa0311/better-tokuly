import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import type { notify } from "@tokuly/api";
import { daysOf, entriesOf, entryArrivals, type InboxFilter } from "@tokuly/core/notifications";
import {
  CheckCheck,
  Inbox,
  MailCheck,
  MailOpen,
  MoreHorizontal,
  Settings,
  Trash2,
} from "lucide-react";
import { type ReactNode, useEffect, useEffectEvent, useState } from "react";
import { ArrivedPill, useArrivals } from "#/components/ui/arrivals";
import { CountBadge } from "#/components/ui/badge";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useInbox, usePreferences, useUnread } from "./api";
import { CategoryIcon } from "./category";
import { openNotification, useInboxActions } from "./inbox-actions";
import { NotificationRow } from "./notification-row";
import { PushPrompt } from "./push-prompt";

/** The filter tabs: everything, unread only, or one category (`c:<id>`). */
export type InboxTab = "all" | "unread" | `c:${string}`;

function filterOf(tab: InboxTab): InboxFilter {
  if (tab === "all") return { category: "", unreadOnly: false };
  if (tab === "unread") return { category: "", unreadOnly: true };
  return { category: tab.slice(2), unreadOnly: false };
}

interface TabEntry {
  value: InboxTab;
  label: string;
  /** Its icon, in a tab or in the side list. */
  icon(size: "tab" | "sm"): ReactNode;
  /** Unread entries behind the tab. */
  unread: number;
}

/** The notification inbox: what happened, newest first, filterable by category. */
export function InboxScreen({
  tab,
  onTabChange,
}: {
  tab: InboxTab;
  onTabChange(tab: InboxTab): void;
}) {
  const { t } = useTranslation("notifications");
  const filter = filterOf(tab);
  const inbox = useInbox(filter);
  const unread = useUnread();
  // Unread is quiet: the inbox has its other tabs, and says for itself what it could not read.
  const preferences = usePreferences();
  const actions = useInboxActions();
  const [clearing, setClearing] = useState<"read" | "all" | null>(null);

  const categories = preferences.data?.categories ?? [];
  const tabs: TabEntry[] = [
    { value: "all", label: t("tabs.all"), icon: () => <Inbox className="size-4" />, unread: 0 },
    {
      value: "unread",
      label: t("tabs.unread"),
      icon: () => <MailOpen className="size-4" />,
      unread: unread.total,
    },
    ...categories.map(
      (category): TabEntry => ({
        value: `c:${category.category}`,
        label: category.label,
        icon: (size) => <CategoryIcon category={category.category} size={size} />,
        unread: unread.byCategory[category.category] ?? 0,
      }),
    ),
  ];
  const categoryLabel =
    categories.find((category) => category.category === filter.category)?.label ?? "";

  const entries = entriesOf(inbox.data);
  const unreadHere = filter.category ? (unread.byCategory[filter.category] ?? 0) : unread.total;

  const clear = async () =>
    clearing &&
    actions.clear.mutateAsync({ category: filter.category, readOnly: clearing === "read" });

  return (
    <Page
      section="notifications"
      title={t("title")}
      actions={
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("actions.markAllRead")}
            title={t("actions.markAllRead")}
            disabled={unreadHere === 0 || actions.readAll.isPending}
            onClick={() =>
              actions.readAll.mutate({ category: filter.category, upToId: entries[0]?.id })
            }
          >
            <CheckCheck className="size-5" />
          </Button>
          <Link
            to="/notifications/settings"
            aria-label={t("actions.settings")}
            title={t("actions.settings")}
            className="grid size-9 place-items-center rounded-full hover:bg-surface-2"
          >
            <Settings className="size-5" />
          </Link>
          <Menu
            title={t("title")}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={t("actions.more")}>
                <MoreHorizontal className="size-5" />
              </Button>
            }
            actions={[
              {
                label: t("actions.clearRead"),
                icon: <MailCheck />,
                onSelect: () => setClearing("read"),
              },
              {
                label: t("actions.clearAll"),
                icon: <Trash2 />,
                danger: true,
                onSelect: () => setClearing("all"),
              },
            ]}
          />
        </>
      }
    >
      <div className="lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        {/* Phones: a strip of pills. Wide screens: the same filters as a side list. */}
        <Tabs<InboxTab>
          className="mb-4 lg:hidden"
          value={tab}
          onChange={onTabChange}
          items={tabs.map((entry) => ({
            value: entry.value,
            label: entry.label,
            icon: entry.icon("tab"),
            badge: entry.unread,
          }))}
        />
        <BaseTabs.Root
          value={tab}
          onValueChange={(next, details) => details.reason === "none" && onTabChange(next)}
          orientation="vertical"
          className="contents"
        >
          <BaseTabs.List
            aria-label={t("tabs.label")}
            className="sticky top-20 hidden flex-col gap-1 lg:flex"
          >
            {tabs.map((entry) => (
              <BaseTabs.Tab
                key={entry.value}
                value={entry.value}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-2xl border-2 border-transparent px-3 text-left text-[15px] font-bold text-ink-soft transition-colors outline-none hover:bg-surface-2 hover:text-ink",
                  "focus-visible:ring-[3px] focus-visible:ring-brand/40",
                  "data-[active]:sticker-sm data-[active]:bg-surface data-[active]:text-ink data-[active]:hover:bg-surface",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center">{entry.icon("sm")}</span>
                <span className="min-w-0 flex-1 leading-tight">{entry.label}</span>
                <CountBadge count={entry.unread} className="border-0" />
              </BaseTabs.Tab>
            ))}
          </BaseTabs.List>
        </BaseTabs.Root>

        <div className="min-w-0 lg:max-w-3xl">
          <InboxEntries tab={tab} categoryLabel={categoryLabel} />
        </div>
      </div>

      <ConfirmDialog
        open={clearing !== null}
        onOpenChange={(open) => !open && setClearing(null)}
        title={clearing === "read" ? t("clear.readTitle") : t("clear.allTitle")}
        description={[
          clearing === "read" ? t("clear.readBody") : t("clear.allBody"),
          categoryLabel && t("clear.onlyCategory", { category: categoryLabel }),
        ]
          .filter(Boolean)
          .join(" ")}
        confirmLabel={t("clear.confirm")}
        danger
        send={clear}
      />
    </Page>
  );
}

/**
 * The notifications behind a filter, by day: what the inbox shows beside its
 * filters, and what a deck column shows.
 */
export function InboxEntries({ tab, categoryLabel }: { tab: InboxTab; categoryLabel: string }) {
  const { t } = useTranslation("notifications");
  const queryClient = useQueryClient();
  const router = useRouter();
  const inbox = useInbox(filterOf(tab));
  const actions = useInboxActions();
  const now = useNow();
  const entries = entriesOf(inbox.data);

  const live = useArrivals(entries, tab, "inbox");
  const hears = useEffectEvent((entry: notify.Notification) => live.arrives(entry.id, false));
  useEffect(() => entryArrivals.hear((entry) => hears(entry)), []);

  if (notRead(inbox))
    return (
      <NotRead
        query={inbox}
        loading={
          <>
            {/* It asks what it needs together with the entries, and stands above them from the start. */}
            <PushPrompt placeholder={<EntriesSkeleton />} />
            <EntriesSkeleton />
          </>
        }
      />
    );
  if (entries.length === 0) return <Empty tab={tab} categoryLabel={categoryLabel} />;
  return (
    <>
      <PushPrompt placeholder={<EntriesSkeleton />} />
      <div ref={live.start} />
      {daysOf(live.shown, live.waiting, now).map((section, index) => (
        <section key={section.bucket} aria-label={t(`sections.${section.bucket}`)} className="mb-4">
          {/* The line of the first day has the height of what arrived: a notice is pressed anywhere on it. */}
          <div
            className={cn("flex items-center justify-between gap-2 pb-1.5", index === 0 && "h-13")}
          >
            <Heading level={4} className="px-2">
              {t(`sections.${section.bucket}`)}
            </Heading>
            {index === 0 && live.arrived > 0 && (
              <ArrivedPill
                testId="inbox-arrived"
                label={t("arrived", { count: live.arrived })}
                start={live.start}
                inLine
                onShow={live.letIn}
              />
            )}
          </div>
          <ul className="flex flex-col gap-2">
            {section.entries.map((entry) => (
              <NotificationRow
                key={entry.id}
                entry={entry}
                now={now}
                onOpen={() => openNotification(queryClient, router, entry)}
                onRead={() => !entry.read && actions.read.mutate([entry.id])}
                onDelete={() => actions.remove.mutate([entry.id])}
              />
            ))}
          </ul>
        </section>
      ))}
      <LoadMore query={inbox} showEnd={entries.length > 15} />
    </>
  );
}

const EntriesSkeleton = () => (
  <div className="flex flex-col gap-2" aria-busy>
    {[0, 1, 2, 3, 4].map((i) => (
      <Skeleton key={i} className="h-[4.75rem]" />
    ))}
  </div>
);

function Empty({ tab, categoryLabel }: { tab: InboxTab; categoryLabel: string }) {
  const { t } = useTranslation("notifications");
  if (tab === "unread")
    return <EmptyState emoji="🎉" title={t("empty.unreadTitle")} body={t("empty.unreadBody")} />;
  if (tab !== "all")
    return (
      <EmptyState
        emoji="📭"
        title={t("empty.categoryTitle", { category: categoryLabel })}
        body={t("empty.categoryBody")}
      />
    );
  return <Nothing of="notifications" />;
}
