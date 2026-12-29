import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { feed } from "@tokuly/api";
import {
  activityPreferencesQuery,
  CLEAR_RANGES,
  type ClearRange,
  feedKeys,
  filterKinds,
  rangeStart,
} from "@tokuly/core/feed";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { NotRead, notRead, Section, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { activityClient } from "./data";

/** Which kinds of the viewer's activity other people get to see. */
function useActivityPreferences(enabled = true) {
  return useQuery({ ...activityPreferencesQuery(activityClient), enabled });
}

/** The kinds one's own log can be narrowed to, once there is more than one. */
export function LogKinds({ value, onChange }: { value: string; onChange(kind: string): void }) {
  const { t } = useTranslation("notes");
  // Unread is quiet: only the filter over the log; the log says it when nothing can be read.
  const kinds = filterKinds(useActivityPreferences().data);
  if (kinds.length < 2) return null;
  return (
    <ChoiceChips
      rail
      testID="activity-kind"
      label={t("activity.filter")}
      value={value}
      onChange={onChange}
      options={[
        { value: "", label: t("activity.allKinds") },
        ...kinds.map((entry) => ({
          value: entry.kind,
          label: `${entry.label} ${entry.entryCount}`,
        })),
      ]}
    />
  );
}

/** Removes the viewer's entries of a time range, optionally of one kind only. */
export function ClearLogDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const kinds = filterKinds(useActivityPreferences().data);
  const [range, setRange] = useState<ClearRange>("today");
  const [kind, setKind] = useState("");
  const [busy, setBusy] = useState(false);
  const clear = async () => {
    setBusy(true);
    try {
      const from = rangeStart(range);
      const answer = await asAccount(() =>
        activityClient().clearActivity({
          from: from ? timestampFromDate(from) : undefined,
          kindPrefix: kind,
          everything: !from,
        }),
      );
      if (!answer) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: feedKeys.activity }),
        queryClient.invalidateQueries({ queryKey: feedKeys.preferences }),
      ]);
      say(NOTES_ANSWERS, "activity.clear.done", { count: answer.deletedCount });
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ConfirmDialog
      testID="activity-clear"
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("activity.clear.title")}
      description={t("activity.clear.body")}
      confirmLabel={t("activity.clear.confirm")}
      danger
      loading={busy}
      onConfirm={() => void clear()}
    >
      <View className="gap-3">
        <ChoiceChips
          testID="activity-clear-range"
          label={t("activity.clear.range")}
          value={range}
          onChange={setRange}
          options={CLEAR_RANGES.map((value) => ({
            value,
            label: t(`activity.clear.ranges.${value}`),
          }))}
        />
        {kinds.length > 1 && (
          <ChoiceChips
            testID="activity-clear-kind"
            label={t("activity.clear.kind")}
            value={kind}
            onChange={setKind}
            options={[
              { value: "", label: t("activity.allKinds") },
              ...kinds.map((entry) => ({ value: entry.kind, label: entry.label })),
            ]}
          />
        )}
      </View>
    </ConfirmDialog>
  );
}

/** Which kinds of the viewer's activity other people get to see; hiding a kind hides its past too. */
export function LogVisibilitySheet({ visible, onClose }: { visible: boolean; onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const preferences = useActivityPreferences(visible);
  const [busy, setBusy] = useState(false);
  const change = async (kind: string, visibleToOthers: boolean) => {
    setBusy(true);
    queryClient.setQueryData<feed.ActivityKindPreference[]>(feedKeys.preferences, (current) =>
      current?.map((entry) => (entry.kind === kind ? { ...entry, visibleToOthers } : entry)),
    );
    try {
      const answer = await asAccount(() =>
        activityClient().setActivityKindVisibility({ kind, visibleToOthers }),
      );
      if (!answer) return;
      queryClient.setQueryData(feedKeys.preferences, answer.kinds);
      // The viewer's own log marks hidden entries.
      void queryClient.invalidateQueries({ queryKey: feedKeys.activity });
    } catch (error) {
      void queryClient.invalidateQueries({ queryKey: feedKeys.preferences });
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(false);
    }
  };
  const kinds = preferences.data ?? [];
  return (
    <Sheet visible={visible} onClose={onClose} testID="activity-preferences">
      <View className="gap-3 px-4 pb-6">
        <Heading>{t("activity.preferences.title")}</Heading>
        <Text className="text-sm text-ink-soft">{t("activity.preferences.body")}</Text>
        {notRead(preferences) ? (
          <NotRead query={preferences} compact loading={<Spinner />} />
        ) : (
          <Section onSheet>
            {kinds.map((entry) => (
              <SwitchRow
                key={entry.kind}
                testID={`activity-kind-${entry.kind}`}
                label={entry.label}
                // Several kinds can share a name (a family and its members): the kind tells them apart.
                hint={
                  [
                    kinds.some((other) => other.kind !== entry.kind && other.label === entry.label)
                      ? entry.kind
                      : "",
                    entry.entryCount > 0
                      ? t("activity.preferences.count", { count: entry.entryCount })
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ") || undefined
                }
                value={entry.visibleToOthers}
                disabled={busy}
                onChange={(next) => void change(entry.kind, next)}
              />
            ))}
          </Section>
        )}
        <Text className="rounded-2xl bg-surface-2 px-3 py-2.5 text-sm leading-relaxed text-ink-soft">
          {t("activity.preferences.note")}
        </Text>
      </View>
    </Sheet>
  );
}
