import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fromDate, school, toDate } from "@tokuly/api";
import {
  endedSessions,
  fromLocalInput,
  momentLabel,
  refreshSchool,
  schoolQueries,
  sessionTimesCheck,
  sourceKey,
  studyTime,
  toLocalInput,
} from "@tokuly/core/school";
import { SCHOOL_MEMO_MAX, schoolMemoRule } from "@tokuly/core/school/rules";
import { PenLine, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { Nothing } from "#/features/create/nothing";
import { useAccountTimeZone } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";
import { studyClient, toastError } from "./api";

import { Block, RowsSkeleton, SubjectPill } from "./parts";
import { SubjectSelect } from "./subject-select";
import { CheersDialog } from "./timer-card";

/** The study log, newest first, with "log time afterwards" and editing. */
export function StudyLog() {
  const { t, i18n } = useTranslation("school");
  const [logging, setLogging] = useState(false);
  const zone = useAccountTimeZone();
  const [editing, setEditing] = useState<school.StudySession | undefined>(undefined);
  const query = useInfiniteQuery(schoolQueries.sessions(studyClient));
  const sessions = endedSessions(query.data?.pages);

  return (
    <Block
      title={t("log.title")}
      action={
        <Button
          size="sm"
          variant="secondary"
          icon={<PenLine className="size-4" />}
          onClick={() => setLogging(true)}
        >
          {t("log.add")}
        </Button>
      }
    >
      {query.isPending ? (
        <Held>
          <RowsSkeleton />
        </Held>
      ) : sessions.length === 0 ? (
        <Nothing of="studyLog" runs={{ studyLog: () => setLogging(true) }} />
      ) : (
        <ul className="flex flex-col gap-1.5" aria-label={t("log.title")}>
          {sessions.map((session) => {
            const started = toDate(session.startedAt);
            const source = sourceKey(session.source);
            return (
              <li key={session.id}>
                <button
                  type="button"
                  onClick={() => setEditing(session)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5 text-left transition-colors hover:bg-surface-3"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <SubjectPill subject={session.subject} />
                      <span
                        className={
                          source === "manual"
                            ? "rounded-full border-2 border-dashed border-ink-faint px-2 text-[11px] font-black text-ink-soft"
                            : "rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-black text-ink-soft"
                        }
                      >
                        {t(`log.source.${source}`)}
                      </span>
                      {session.cheerCount > 0 && (
                        <span className="text-xs font-bold">📣 {session.cheerCount}</span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-bold text-ink-soft">
                      {started && momentLabel(started, i18n.language, zone)}
                      {session.memo && ` · ${session.memo}`}
                    </span>
                  </span>
                  <span className="shrink-0 font-black">
                    {studyTime(session.studiedSeconds, i18n.language)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <LoadMore query={query} />
      {logging && <LogDialog onClose={() => setLogging(false)} />}
      {editing && <SessionDialog session={editing} onClose={() => setEditing(undefined)} />}
    </Block>
  );
}

/** What is wrong with the times of a form, said under its end. */
function timesError(
  times: { start: string; end: string },
  zone: string,
  timed?: { start: string; end: string },
): "outside" | "TIME_RANGE_INVALID" | undefined {
  const { outside, valid } = sessionTimesCheck(
    {
      ...times,
      startedAt: fromLocalInput(times.start, zone),
      endedAt: fromLocalInput(times.end, zone),
    },
    timed,
  );
  return outside ? "outside" : valid ? undefined : "TIME_RANGE_INVALID";
}

/** Logs study time after the fact. It counts in one's own totals, not in the friends' ranking. */
function LogDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  // Times are entered on the account's clock, like every time of the school area.
  const zone = useAccountTimeZone();
  const form = useAppForm({
    defaultValues: {
      start: toLocalInput(new Date(Date.now() - 60 * 60_000), zone),
      end: toLocalInput(new Date(), zone),
      subjectId: "",
      memo: "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const startedAt = fromLocalInput(value.start, zone);
        const endedAt = fromLocalInput(value.end, zone);
        await studyClient().logStudySession({
          startedAt: startedAt && fromDate(startedAt),
          endedAt: endedAt && fromDate(endedAt),
          subjectId: value.subjectId,
          memo: value.memo,
        });
        toast.success(t("log.added"));
        refreshSchool(queryClient, "study");
        onClose();
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { TIME_RANGE_INVALID: "end", SESSION_OVERLAPS: "end" },
          "school",
        );
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("log.addTitle")}
        description={t("log.addLead")}
        submitLabel={t("log.addAction")}
      >
        <FieldRow className="grid gap-3 sm:grid-cols-2">
          <form.AppField name="start">
            {(field) => (
              <field.TextField namespace="school" label={t("log.start")} type="datetime-local" />
            )}
          </form.AppField>
          <form.AppField
            name="end"
            validators={{
              onChangeListenTo: ["start"],
              onChange: ({ value, fieldApi }) =>
                timesError({ start: fieldApi.form.state.values.start, end: value }, zone),
            }}
          >
            {(field) => (
              <field.TextField namespace="school" label={t("log.end")} type="datetime-local" />
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField name="subjectId">
          {(field) => (
            <field.Control>
              {(value: string, change) => <SubjectSelect value={value} onChange={change} />}
            </field.Control>
          )}
        </form.AppField>
        <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
          {(field) => (
            <field.TextField
              namespace="school"
              label={t("timer.memo")}
              maxLength={SCHOOL_MEMO_MAX}
              placeholder={t("timer.memoPlaceholder")}
            />
          )}
        </form.AppField>
        <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
          {t("log.manualNote")}
        </p>
      </FormDialog>
    </form.AppForm>
  );
}

/**
 * A logged session: change its subject or memo, correct its times, or
 * delete it. A session the server timed can only be made shorter; one
 * logged by hand can be moved freely.
 */
function SessionDialog({ session, onClose }: { session: school.StudySession; onClose(): void }) {
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const original = {
    start: toLocalInput(toDate(session.startedAt) ?? new Date(), zone),
    end: toLocalInput(toDate(session.endedAt) ?? new Date(), zone),
  };
  const [deleting, setDeleting] = useState(false);
  const [cheersOpen, setCheersOpen] = useState(false);
  const timed = session.source !== school.SessionSource.MANUAL;
  const done = () => {
    refreshSchool(queryClient, "study");
    onClose();
  };
  const form = useAppForm({
    defaultValues: { ...original, subjectId: session.subject?.id ?? "", memo: session.memo },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { start, end, subjectId, memo } = value;
        const startedAt = fromLocalInput(start, zone);
        const endedAt = fromLocalInput(end, zone);
        await studyClient().updateStudySession({
          sessionId: session.id,
          ...(subjectId !== (session.subject?.id ?? "") ? { subjectId } : {}),
          ...(memo !== session.memo ? { memo } : {}),
          // An untouched end keeps its seconds: only what was changed is sent as typed.
          ...(start !== original.start || end !== original.end
            ? {
                startedAt:
                  start === original.start ? session.startedAt : startedAt && fromDate(startedAt),
                endedAt: end === original.end ? session.endedAt : endedAt && fromDate(endedAt),
              }
            : {}),
        });
        done();
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { TIME_RANGE_INVALID: "end", SESSION_OVERLAPS: "end" },
          "school",
        );
      }
    },
  });
  const remove = useMutation({
    mutationFn: () => studyClient().deleteStudySession({ sessionId: session.id }),
    onSuccess: () => {
      toast.success(t("log.deleted"));
      done();
    },
    onError: toastError,
  });

  return (
    <>
      <form.AppForm>
        <FormDialog
          open
          onOpenChange={(open) => !open && onClose()}
          title={t("log.editTitle")}
          description={`${t(`log.source.${sourceKey(session.source)}`)} · ${studyTime(session.studiedSeconds, i18n.language)}`}
          submitLabel={t("common:actions.save")}
          cancelLabel={false}
          aside={
            <Button
              variant="ghost"
              className="text-danger"
              icon={<Trash2 className="size-4" />}
              onClick={() => setDeleting(true)}
            >
              {t("common:actions.delete")}
            </Button>
          }
        >
          <form.AppField name="subjectId">
            {(field) => (
              <field.Control>
                {(value: string, change) => <SubjectSelect value={value} onChange={change} />}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("timer.memo")}
                maxLength={SCHOOL_MEMO_MAX}
              />
            )}
          </form.AppField>
          <FieldRow className="grid gap-3 sm:grid-cols-2">
            <form.AppField name="start">
              {(field) => (
                <field.TextField
                  namespace="school"
                  label={t("log.start")}
                  type="datetime-local"
                  min={timed ? original.start : undefined}
                  max={timed ? original.end : undefined}
                />
              )}
            </form.AppField>
            <form.AppField
              name="end"
              validators={{
                onChangeListenTo: ["start"],
                onChange: ({ value, fieldApi }) => {
                  const wrong = timesError(
                    { start: fieldApi.form.state.values.start, end: value },
                    zone,
                    timed ? original : undefined,
                  );
                  return wrong === "outside" ? t("log.onlyShorter") : wrong;
                },
              }}
            >
              {(field) => (
                <field.TextField
                  namespace="school"
                  label={t("log.end")}
                  type="datetime-local"
                  min={timed ? original.start : undefined}
                  max={timed ? original.end : undefined}
                />
              )}
            </form.AppField>
          </FieldRow>
          <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
            {timed ? t("log.timedNote") : t("log.manualNote")}
          </p>
          {session.cheerCount > 0 && (
            <Button variant="secondary" onClick={() => setCheersOpen(true)}>
              📣 {t("study.cheersCount", { count: session.cheerCount })}
            </Button>
          )}
        </FormDialog>
      </form.AppForm>
      {cheersOpen && <CheersDialog sessionId={session.id} onClose={() => setCheersOpen(false)} />}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("log.deleteTitle")}
        description={t("log.deleteBody")}
        confirmLabel={t("common:actions.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}
