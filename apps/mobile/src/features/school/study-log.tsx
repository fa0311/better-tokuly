import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fromDate, school, toDate } from "@tokuly/api";
import {
  endedSessions,
  fromLocalInput,
  momentLabel,
  refreshSchool,
  type SessionTimes,
  schoolQueries,
  sourceKey,
  studyTime,
  toLocalInput,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import {
  SCHOOL_MEMO_MAX,
  SESSION_FIELD_OF_REASON,
  schoolMemoRule,
  sessionTimesProblem,
} from "@tokuly/core/school/rules";
import { PenLine } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { NotRead, notRead } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { Cheers } from "./cheers";
import { asAccount, NS, studyClient, useAccountTimeZone } from "./data";
import { Block, SubjectPill } from "./parts";
import { SubjectChoice } from "./subject-choice";

/** The study log, newest first: a tap edits a session, 「あとから記録」 logs time the timer missed. */
export function StudyLog() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const zone = useAccountTimeZone();
  const [logging, setLogging] = useState(false);
  const [editing, setEditing] = useState<school.StudySession>();
  const query = useInfiniteQuery(schoolQueries.sessions(studyClient));
  const sessions = endedSessions(query.data?.pages);

  return (
    <Block
      title={t("log.title")}
      action={
        <Button
          testID="log-add"
          size="sm"
          variant="secondary"
          icon={<PenLine size={16} color={colors.ink} />}
          onPress={() => setLogging(true)}
        >
          {t("log.add")}
        </Button>
      }
    >
      {notRead(query) ? (
        <NotRead query={query} namespace={NS} compact />
      ) : sessions.length === 0 ? (
        <Nothing of="studyLog" runs={{ studyLog: () => setLogging(true) }} />
      ) : (
        <View testID="study-log" accessibilityLabel={t("log.title")} className="gap-1.5">
          {sessions.map((session) => {
            const started = toDate(session.startedAt);
            const source = sourceKey(session.source);
            return (
              <Pressable
                key={session.id}
                testID={`log-${session.id}`}
                accessibilityRole="button"
                onPress={() => setEditing(session)}
                className="flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5 active:bg-surface-3"
              >
                <View className="flex-1 gap-0.5">
                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <SubjectPill subject={session.subject} />
                    <Text
                      className={`overflow-hidden rounded-full px-2 py-0.5 text-[11px] font-black text-ink-soft ${source === "manual" ? "border-2 border-dashed border-ink-faint" : "bg-surface-3"}`}
                    >
                      {t(`log.source.${source}`)}
                    </Text>
                    {session.cheerCount > 0 && (
                      <Text className="text-xs font-bold text-ink">📣 {session.cheerCount}</Text>
                    )}
                  </View>
                  <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
                    {started && momentLabel(started, i18n.language, zone)}
                    {session.memo ? ` · ${session.memo}` : ""}
                  </Text>
                </View>
                <Text className="font-black text-ink">
                  {studyTime(session.studiedSeconds, i18n.language)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {query.hasNextPage && (
        <Button
          testID="log-more"
          variant="ghost"
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        >
          {t("common:actions.more")}
        </Button>
      )}
      <Sheet visible={logging} onClose={() => setLogging(false)} testID="log-sheet">
        {logging && <LogForm onDone={() => setLogging(false)} />}
      </Sheet>
      <Sheet
        visible={Boolean(editing)}
        onClose={() => setEditing(undefined)}
        testID="session-sheet"
      >
        {editing && (
          <SessionForm key={editing.id} session={editing} onDone={() => setEditing(undefined)} />
        )}
      </Sheet>
    </Block>
  );
}

/** Logs study time after the fact. It counts in one's own totals, not in the friends' ranking. */
function LogForm({ onDone }: { onDone(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  // Times are entered on the account's clock, like every time of the school area.
  const zone = useAccountTimeZone();
  const [opened] = useState(() => ({
    start: toLocalInput(new Date(Date.now() - 60 * 60_000), zone),
    end: toLocalInput(new Date(), zone),
    subjectId: "",
    memo: "",
  }));
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value: { start, end, subjectId, memo }, formApi }) => {
      const startedAt = fromLocalInput(start, zone);
      const endedAt = fromLocalInput(end, zone);
      try {
        const answer = await asAccount(() =>
          studyClient().logStudySession({
            startedAt: startedAt && fromDate(startedAt),
            endedAt: endedAt && fromDate(endedAt),
            subjectId,
            memo,
          }),
        );
        if (!answer) return;
        refreshSchool(queryClient, "study");
        say(SCHOOL_ANSWERS, "log.added");
        onDone();
      } catch (error) {
        showRefusal(formApi, error, SESSION_FIELD_OF_REASON, NS);
      }
    },
  });

  return (
    <FormScrollView contentContainerClassName="gap-4 pb-4">
      <View className="gap-0.5">
        <Text className="text-xl font-black text-ink">{t("log.addTitle")}</Text>
        <Text className="text-sm text-ink-soft">{t("log.addLead")}</Text>
      </View>
      <View className="gap-3">
        <form.AppField name="start">
          {(field) => (
            <field.Field label={t("log.start")} namespace={NS}>
              {(value: string, change) => (
                <MomentInput
                  testID="log-start"
                  label={t("log.start")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
        <form.AppField
          name="end"
          validators={{
            onChangeListenTo: ["start"],
            onChange: ({ value, fieldApi }) =>
              sessionTimesProblem({ start: fieldApi.form.state.values.start, end: value }, zone),
          }}
        >
          {(field) => (
            <field.Field label={t("log.end")} namespace={NS} live>
              {(value: string, change) => (
                <MomentInput
                  testID="log-end"
                  label={t("log.end")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
      </View>
      <form.AppField name="subjectId">
        {(field) => (
          <field.Control>
            {(value: string, change) => (
              <SubjectChoice testID="log-subject" value={value} onChange={change} />
            )}
          </field.Control>
        )}
      </form.AppField>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="log-memo"
            label={t("timer.memo")}
            maxLength={SCHOOL_MEMO_MAX}
            placeholder={t("timer.memoPlaceholder")}
          />
        )}
      </form.AppField>
      <Note>{t("log.manualNote")}</Note>
      <form.AppForm>
        <form.SubmitButton testID="log-save" block>
          {t("log.addAction")}
        </form.SubmitButton>
      </form.AppForm>
    </FormScrollView>
  );
}

/**
 * A logged session: change its subject or memo, correct its times, or
 * delete it. A session the server timed can only be made shorter; one
 * logged by hand can be moved freely.
 */
function SessionForm({ session, onDone }: { session: school.StudySession; onDone(): void }) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const [original] = useState<SessionTimes>(() => ({
    start: toLocalInput(toDate(session.startedAt) ?? new Date(), zone),
    end: toLocalInput(toDate(session.endedAt) ?? new Date(), zone),
  }));
  const timed = session.source !== school.SessionSource.MANUAL;
  const done = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "study");
    onDone();
  };
  const form = useAppForm({
    defaultValues: { ...original, subjectId: session.subject?.id ?? "", memo: session.memo },
    onSubmit: async ({ value: { start, end, subjectId, memo }, formApi }) => {
      const startedAt = fromLocalInput(start, zone);
      const endedAt = fromLocalInput(end, zone);
      try {
        done(
          await asAccount(() =>
            studyClient().updateStudySession({
              sessionId: session.id,
              ...(subjectId !== (session.subject?.id ?? "") ? { subjectId } : {}),
              ...(memo !== session.memo ? { memo } : {}),
              // An untouched time keeps its seconds: only what was changed is sent as picked.
              ...(start !== original.start || end !== original.end
                ? {
                    startedAt:
                      start === original.start
                        ? session.startedAt
                        : startedAt && fromDate(startedAt),
                    endedAt: end === original.end ? session.endedAt : endedAt && fromDate(endedAt),
                  }
                : {}),
            }),
          ),
        );
      } catch (error) {
        showRefusal(formApi, error, SESSION_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const remove = useMutation({
    mutationFn: () => asAccount(() => studyClient().deleteStudySession({ sessionId: session.id })),
    onSuccess: (answer) => {
      if (answer) say(SCHOOL_ANSWERS, "log.deleted");
      done(answer);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const confirmRemove = () =>
    void confirm({
      title: t("log.deleteTitle"),
      description: t("log.deleteBody"),
      confirmLabel: t("common:actions.delete"),
      danger: true,
      onConfirm: () => remove.mutate(),
    });

  return (
    <FormScrollView contentContainerClassName="gap-4 pb-4">
      <View className="gap-0.5">
        <Text className="text-xl font-black text-ink">{t("log.editTitle")}</Text>
        <Text className="text-sm text-ink-soft">
          {t(`log.source.${sourceKey(session.source)}`)} ·{" "}
          {studyTime(session.studiedSeconds, i18n.language)}
        </Text>
      </View>
      <form.AppField name="subjectId">
        {(field) => (
          <field.Control>
            {(value: string, change) => (
              <SubjectChoice testID="session-subject" value={value} onChange={change} />
            )}
          </field.Control>
        )}
      </form.AppField>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="session-memo"
            label={t("timer.memo")}
            maxLength={SCHOOL_MEMO_MAX}
          />
        )}
      </form.AppField>
      <View className="gap-3">
        <form.AppField name="start">
          {(field) => (
            <field.Field label={t("log.start")} namespace={NS}>
              {(value: string, change) => (
                <MomentInput
                  testID="log-start"
                  label={t("log.start")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
        <form.AppField
          name="end"
          validators={{
            onChangeListenTo: ["start"],
            onChange: ({ value, fieldApi }) => {
              const wrong = sessionTimesProblem(
                { start: fieldApi.form.state.values.start, end: value },
                zone,
                timed ? original : undefined,
              );
              return wrong === "outside" ? t("log.onlyShorter") : wrong;
            },
          }}
        >
          {(field) => (
            <field.Field label={t("log.end")} namespace={NS} live>
              {(value: string, change) => (
                <MomentInput
                  testID="log-end"
                  label={t("log.end")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
      </View>
      <Note>{timed ? t("log.timedNote") : t("log.manualNote")}</Note>
      {session.cheerCount > 0 && (
        <View className="gap-2">
          <Text className="px-1 text-sm font-bold text-ink-soft">
            📣 {t("study.cheersCount", { count: session.cheerCount })}
          </Text>
          <Cheers sessionId={session.id} />
        </View>
      )}
      <form.AppForm>
        <form.SubmitButton testID="session-save" block disabled={remove.isPending}>
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
      <Button
        testID="session-delete"
        variant="ghost"
        block
        loading={remove.isPending}
        disabled={submitting}
        onPress={confirmRemove}
      >
        {t("common:actions.delete")}
      </Button>
    </FormScrollView>
  );
}

/** A moment as `YYYY-MM-DDTHH:MM` on the account's clock: its date and its time, each a tap to change. */
function MomentInput({
  testID,
  label,
  value,
  onChange,
}: {
  testID: string;
  label: string;
  value: string;
  onChange(value: string): void;
}) {
  const { t } = useTranslation(NS);
  const zone = useAccountTimeZone();
  const [picking, setPicking] = useState<"date" | "time">();
  const [date = "", time = ""] = value.split("T");
  const picked = (moment: Date) => {
    const [pickedDate = date, pickedTime = time] = toLocalInput(moment, zone).split("T");
    onChange(picking === "date" ? `${pickedDate}T${time}` : `${date}T${pickedTime}`);
  };
  return (
    <>
      <View className="flex-row gap-2">
        <Chip
          testID={`${testID}-date`}
          label={date.replaceAll("-", "/")}
          onPress={() => setPicking("date")}
        />
        <Chip testID={`${testID}-time`} label={time} onPress={() => setPicking("time")} />
      </View>
      <PickerSheet
        testID={testID}
        visible={picking !== undefined}
        title={label}
        value={fromLocalInput(value, zone) ?? new Date()}
        zone={zone}
        mode={picking ?? "date"}
        minuteInterval={1}
        confirmLabel={t("common:actions.done")}
        onSelect={picked}
        onClose={() => setPicking(undefined)}
      />
    </>
  );
}

function Chip({ testID, label, onPress }: { testID: string; label: string; onPress(): void }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      className="rounded-control border-2 border-line bg-surface px-4 py-2.5 active:bg-surface-2"
    >
      <Text className="text-base font-bold text-ink">{label}</Text>
    </Pressable>
  );
}

function Note({ children }: { children: string }) {
  return (
    <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">{children}</Text>
  );
}
