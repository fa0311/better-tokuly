import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type feed, fromDate, toMillis } from "@tokuly/api";
import { CLEAR_RANGES, type ClearRange, filterKinds, rangeStart } from "@tokuly/core/feed";
import { groupByDay } from "@tokuly/core/format";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Choice, ChoiceChips, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { activityClient, feedKeys, useActivityPreferences, useMyActivity } from "./api";
import { dayLabel } from "./days";
import { LogRows } from "./log-rows";

export function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2, 3].map((index) => (
        <Skeleton key={index} className="h-16" />
      ))}
    </div>
  );
}

/** Everything the viewer did, by day and narrowed by kind; an entry is taken out of it here. */
export function MyLog() {
  const { t, i18n } = useTranslation("notes");
  const [kind, setKind] = useVisitState("my log", "");
  const query = useMyActivity(kind);
  // Unread is quiet: only the filter over the log; the log says it when nothing can be read.
  const preferences = useActivityPreferences();
  const activities = query.data?.pages.flatMap((page) => page.activities) ?? [];
  const kinds = filterKinds(preferences.data);

  return (
    <>
      {/* The filter stands above the log, once there is more than one kind. */}
      {preferences.isLoading && <Held />}
      {kinds.length > 1 && (
        <ChoiceChips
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
                <Heading level={4} className="mb-1.5 px-1">
                  {dayLabel(day.date, i18n.language, t)}
                </Heading>
                <LogRows activities={day.items} />
              </section>
            ),
          )}
          <LoadMore query={query} showEnd />
        </div>
      )}
    </>
  );
}

/** Removes the viewer's entries of a time range, optionally of one kind only. */
export function ClearLogDialog({ onClose }: { onClose(): void }) {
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
      send={() => clear.mutateAsync()}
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
            wrap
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
export function LogVisibilityDialog({ onClose }: { onClose(): void }) {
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
