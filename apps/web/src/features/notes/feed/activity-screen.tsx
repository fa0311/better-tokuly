import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type feed, fromDate, toMillis } from "@tokuly/api";
import { CLEAR_RANGES, type ClearRange, filterKinds, rangeStart } from "@tokuly/core/feed";
import { groupByDay } from "@tokuly/core/format";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { CalendarHeart, Ellipsis, EyeOff, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceChips, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { ReportsList } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { ActivityCardView, ActivityRow } from "./activity-card";
import type { ActivityTab } from "./activity-search";
import {
  activityClient,
  feedKeys,
  useActivityPreferences,
  useFriendsActivity,
  useMyActivity,
} from "./api";
import { dayLabel } from "./days";

/**
 * The log: everything the viewer did (which they can prune, clear and hide
 * from others kind by kind), what their friends have been doing, and the
 * reports the viewer filed.
 */
export function ActivityScreen({
  tab,
  onTabChange,
}: {
  tab: ActivityTab;
  onTabChange(tab: ActivityTab): void;
}) {
  const { t } = useTranslation("notes");
  const [sheet, setSheet] = useState<"clear" | "preferences">();

  return (
    <Page
      title={t("common:nav.notes")}
      section="notes"
      oneColumn
      actions={
        tab === "mine" && (
          <Menu
            title={t("activity.menu")}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={t("activity.menu")}>
                <Ellipsis className="size-5" />
              </Button>
            }
            actions={[
              {
                label: t("activity.preferences.open"),
                icon: <EyeOff />,
                onSelect: () => setSheet("preferences"),
              },
              {
                label: t("activity.clear.open"),
                icon: <Trash2 />,
                danger: true,
                onSelect: () => setSheet("clear"),
              },
            ]}
          />
        )
      }
    >
      <Tabs<ActivityTab>
        className="mb-4"
        value={tab}
        onChange={onTabChange}
        items={[
          { value: "mine", label: t("activity.tabs.mine") },
          { value: "friends", label: t("activity.tabs.friends") },
          { value: "reports", label: t("activity.tabs.reports") },
        ]}
      />
      {tab === "mine" && <PastLinks />}
      {tab === "mine" && <MyLog />}
      {tab === "friends" && <FriendsLog />}
      {tab === "reports" && <ReportsList />}
      {sheet === "clear" && <ClearDialog onClose={() => setSheet(undefined)} />}
      {sheet === "preferences" && <PreferencesDialog onClose={() => setSheet(undefined)} />}
    </Page>
  );
}

/** The viewer's own past in other shapes: the stories kept, and the summaries of a period. */
function PastLinks() {
  const { t } = useTranslation("notes");
  const links = [
    { to: "/stories/archive", label: t("shortcuts.archive"), icon: CalendarHeart },
    { to: "/recap", label: t("shortcuts.recap"), icon: Sparkles },
  ] as const;
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {links.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className="pressable sticker-sm inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 font-bold"
        >
          <Icon aria-hidden className="size-4" />
          {label}
        </Link>
      ))}
    </div>
  );
}

function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2, 3].map((index) => (
        <Skeleton key={index} className="h-16" />
      ))}
    </div>
  );
}

function MyLog() {
  const { t, i18n } = useTranslation("notes");
  const queryClient = useQueryClient();
  const [kind, setKind] = useState("");
  const query = useMyActivity(kind);
  // Unread is quiet: only the filter over the log; the log says it when nothing can be read.
  const preferences = useActivityPreferences();
  // The filter stands above the log, once there is more than one kind.
  const [removing, setRemoving] = useState<feed.Activity>();
  const activities = query.data?.pages.flatMap((page) => page.activities) ?? [];
  const kinds = filterKinds(preferences.data);

  const remove = useMutation({
    mutationFn: (activity: feed.Activity) =>
      activityClient().deleteActivity({ activityId: activity.id }),
    onSuccess: async () => {
      setRemoving(undefined);
      await queryClient.invalidateQueries({ queryKey: feedKeys.all });
      say(NOTES_ANSWERS, "activity.deleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });

  return (
    <>
      {/* The filter stands above the log, once there is more than one kind. */}
      {preferences.isLoading && <Held />}
      {kinds.length > 1 && (
        <ChoiceChips
          rail
          label={t("activity.filter")}
          value={kind}
          onChange={setKind}
          className="-mx-4 mb-3 gap-1.5 px-4"
          options={[
            { value: "", label: t("activity.allKinds") },
            ...kinds.map((entry) => ({
              value: entry.kind,
              label: (
                <>
                  {entry.label}
                  <span className="opacity-60 tabular-nums">{entry.entryCount}</span>
                </>
              ),
            })),
          ]}
        />
      )}
      {notRead(query) ? (
        <NotRead
          query={query}
          loading={
            <Held>
              <RowsSkeleton />
            </Held>
          }
        />
      ) : activities.length === 0 ? (
        <Nothing of="activity" />
      ) : (
        <div className="flex flex-col gap-4">
          {groupByDay(activities, (activity) => new Date(toMillis(activity.occurredAt))).map(
            (day) => (
              <section key={day.day}>
                <h2 className="mb-1.5 px-1 text-sm font-black text-ink-soft">
                  {dayLabel(day.date, i18n.language, t)}
                </h2>
                <div className="flex flex-col gap-1.5">
                  {day.items.map((activity) => (
                    <ActivityRow
                      key={activity.id}
                      activity={activity}
                      showAudience
                      trailing={
                        <button
                          type="button"
                          aria-label={t("activity.delete")}
                          onClick={() => setRemoving(activity)}
                          className="grid size-9 shrink-0 place-items-center rounded-full text-ink-faint hover:bg-surface-2 hover:text-danger"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      }
                    />
                  ))}
                </div>
              </section>
            ),
          )}
          <LoadMore query={query} showEnd />
        </div>
      )}
      <ConfirmDialog
        open={removing !== undefined}
        onOpenChange={(open) => !open && setRemoving(undefined)}
        title={t("activity.deleteTitle")}
        description={t("activity.deleteBody")}
        confirmLabel={t("activity.deleteConfirm")}
        danger
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing)}
      >
        {removing && (
          <p className="rounded-2xl bg-surface-2 px-3 py-2.5 text-[15px] font-bold">
            {removing.summary}
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}

function FriendsLog() {
  const query = useFriendsActivity("");
  const cards = query.data?.pages.flatMap((page) => page.cards) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        loading={
          <Held>
            <RowsSkeleton />
          </Held>
        }
      />
    );
  if (cards.length === 0) return <Nothing of="friendsActivity" />;
  return (
    <div className="flex flex-col gap-2.5">
      {cards.map(
        (card) => card.activity && <ActivityCardView key={card.activity.id} card={card} />,
      )}
      <LoadMore query={query} showEnd />
    </div>
  );
}

/** Removes the viewer's entries of a time range, optionally of one kind only. */
function ClearDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const preferences = useActivityPreferences();
  const [range, setRange] = useState<ClearRange>("today");
  const [kind, setKind] = useState("");
  const kinds = filterKinds(preferences.data);

  const clear = useMutation({
    mutationFn: () => {
      const from = rangeStart(range);
      return activityClient().clearActivity({
        from: from ? fromDate(from) : undefined,
        kindPrefix: kind,
        everything: !from,
      });
    },
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: feedKeys.all });
      say(NOTES_ANSWERS, "activity.clear.done", { count: response.deletedCount });
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "notes" })),
  });

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("activity.clear.title")}
      description={t("activity.clear.body")}
      confirmLabel={t("activity.clear.confirm")}
      danger
      loading={clear.isPending}
      onConfirm={() => clear.mutate()}
    >
      <ChoiceGroup
        label={t("activity.clear.range")}
        value={range}
        onChange={setRange}
        className="grid grid-cols-2 gap-1.5"
      >
        {CLEAR_RANGES.map((value) => (
          <Choice
            key={value}
            value={value}
            className={(checked) =>
              cn(
                "rounded-2xl border-2 px-3 py-2.5 text-left text-[15px] font-bold",
                checked ? "border-ink bg-brand-soft" : "border-line hover:border-ink-faint",
              )
            }
          >
            {t(`activity.clear.ranges.${value}`)}
          </Choice>
        ))}
      </ChoiceGroup>
      {kinds.length > 1 && (
        <div className="mt-4">
          <p className="mb-1.5 px-1 text-sm font-bold text-ink-soft">{t("activity.clear.kind")}</p>
          <ChoiceChips
            label={t("activity.clear.kind")}
            value={kind}
            onChange={setKind}
            className="gap-1.5"
            options={[
              { value: "", label: t("activity.allKinds") },
              ...kinds.map((entry) => ({ value: entry.kind, label: entry.label })),
            ]}
          />
        </div>
      )}
    </ConfirmDialog>
  );
}

/** Which kinds of the viewer's activity other people get to see. Hiding a kind hides its past entries too. */
function PreferencesDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const preferences = useActivityPreferences();

  const change = useMutation({
    mutationFn: (next: { kind: string; visibleToOthers: boolean }) =>
      activityClient().setActivityKindVisibility(next),
    onMutate: (next) => {
      queryClient.setQueryData<feed.ActivityKindPreference[]>(feedKeys.preferences, (current) =>
        current?.map((entry) =>
          entry.kind === next.kind ? { ...entry, visibleToOthers: next.visibleToOthers } : entry,
        ),
      );
    },
    onSuccess: (response) => {
      queryClient.setQueryData(feedKeys.preferences, response.kinds);
      // The viewer's own log marks hidden entries.
      void queryClient.invalidateQueries({ queryKey: feedKeys.activity });
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey: feedKeys.preferences });
      toast.error(errorMessage(error, { namespace: "notes" }));
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("activity.preferences.title")}
      description={t("activity.preferences.body")}
    >
      {notRead(preferences) ? (
        <NotRead
          query={preferences}
          compact
          loading={
            <Held>
              <RowsSkeleton />
            </Held>
          }
        />
      ) : (
        <div className="flex flex-col">
          {preferences.data?.map((entry) => (
            <SwitchRow
              key={entry.kind}
              label={entry.label}
              // Several kinds can share a name (a family and its members): the kind itself tells them apart.
              hint={
                [
                  sameLabel(preferences.data, entry) ? entry.kind : "",
                  entry.entryCount > 0
                    ? t("activity.preferences.count", { count: entry.entryCount })
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ") || undefined
              }
              checked={entry.visibleToOthers}
              disabled={change.isPending}
              onChange={(visibleToOthers) => change.mutate({ kind: entry.kind, visibleToOthers })}
            />
          ))}
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-surface-2 px-3 py-2.5 text-sm leading-relaxed text-ink-soft">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-brand" />
            {t("activity.preferences.note")}
          </p>
        </div>
      )}
    </Dialog>
  );
}

function sameLabel(
  kinds: feed.ActivityKindPreference[] | undefined,
  entry: feed.ActivityKindPreference,
): boolean {
  return (kinds ?? []).some((other) => other.kind !== entry.kind && other.label === entry.label);
}
