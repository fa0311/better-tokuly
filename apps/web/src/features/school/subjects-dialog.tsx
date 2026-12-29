import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { school } from "@tokuly/api";
import { nextSubjectColor, refreshSchool, SUBJECT_COLORS } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import {
  SCHOOL_NAME_MAX,
  SUBJECT_FIELD_OF_REASON,
  SUBJECT_SHORT_NAME_MAX,
  schoolLineRule,
  subjectEmojiRule,
  subjectNameRule,
  subjectShortNameRule,
} from "@tokuly/core/school/rules";
import { ArchiveRestore, Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog, StackedAnswers } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { timetableClient, toastError, useSubjects } from "./api";
import { RowsSkeleton, SubjectPill } from "./parts";

interface Draft {
  id?: string;
  name: string;
  shortName: string;
  emoji: string;
  color: string;
  teacher: string;
  room: string;
}

const blank = (color: string): Draft => ({
  name: "",
  shortName: "",
  emoji: "",
  color,
  teacher: "",
  room: "",
});

/** The caller's subjects: add, change (name, short form, emoji, colour, usual teacher and room), remove, bring back. */
export function SubjectsDialog({
  open,
  onOpenChange,
  startNew,
  onCreated,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** Open straight on the "new subject" form, and close once it is saved. */
  startNew?: boolean;
  onCreated?(subject: school.Subject): void;
}) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  // The full list (archived ones too) is only needed while the dialog is open.
  const subjects = useSubjects(true, open);
  const [draft, setDraft] = useState<Draft | undefined>(undefined);
  const [removing, setRemoving] = useState<school.Subject | undefined>(undefined);
  const list = subjects.data ?? [];
  const nextColor = nextSubjectColor(list.length);
  // Opening on the form: a draft appears once per opening.
  const [seeded, setSeeded] = useState(false);
  if (open && startNew && !seeded) {
    setSeeded(true);
    setDraft(blank(nextColor));
  }
  if (!open && seeded) setSeeded(false);

  const changed = () => refreshSchool(queryClient, "subjects", "timetable", "exams", "assignments");
  const formId = useId();
  const form = useAppForm({
    defaultValues: draft ?? blank(nextColor),
    onSubmit: async ({ value, formApi }) => {
      try {
        const created = value.id
          ? void (await timetableClient().updateSubject({ subjectId: value.id, ...value }))
          : (await timetableClient().createSubject(value)).subject;
        changed();
        setDraft(undefined);
        if (created) onCreated?.(created);
        if (created && startNew) onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, SUBJECT_FIELD_OF_REASON, "school");
      }
    },
  });
  // Every subject opened starts from what is stored of it.
  useEffect(() => {
    if (draft) form.reset();
  }, [draft, form]);
  const remove = useMutation({
    mutationFn: (subject: school.Subject) =>
      timetableClient().deleteSubject({ subjectId: subject.id }),
    onSuccess: (response) => {
      say(SCHOOL_ANSWERS, response.archived ? "subjects.archivedToast" : "subjects.deletedToast");
      changed();
      setRemoving(undefined);
      setDraft(undefined);
    },
    onError: toastError,
  });
  const restore = useMutation({
    mutationFn: (subject: school.Subject) =>
      timetableClient().updateSubject({ subjectId: subject.id, archived: false }),
    onSuccess: changed,
    onError: toastError,
  });

  const close = (next: boolean) => {
    if (!next) setDraft(undefined);
    onOpenChange(next);
  };

  return (
    <form.AppForm>
      <Dialog
        open={open}
        onOpenChange={close}
        title={draft ? (draft.id ? t("subjects.edit") : t("subjects.add")) : t("subjects.title")}
        footer={
          draft?.id ? (
            <StackedAnswers>
              <form.SubmitButton form={formId} block>
                {t("common:actions.save")}
              </form.SubmitButton>
              <Button
                variant="ghost"
                block
                className="text-danger"
                icon={<Trash2 className="size-4" />}
                onClick={() => setRemoving(list.find((subject) => subject.id === draft.id))}
              >
                {t("common:actions.delete")}
              </Button>
              <Button variant="ghost" block onClick={() => setDraft(undefined)}>
                {t("common:actions.back")}
              </Button>
            </StackedAnswers>
          ) : draft ? (
            <>
              <Button variant="ghost" onClick={() => setDraft(undefined)}>
                {t("common:actions.back")}
              </Button>
              <form.SubmitButton form={formId}>{t("common:actions.save")}</form.SubmitButton>
            </>
          ) : (
            <Button icon={<Plus className="size-4" />} onClick={() => setDraft(blank(nextColor))}>
              {t("subjects.add")}
            </Button>
          )
        }
      >
        {draft ? (
          <form.Form id={formId} className="flex flex-col gap-4">
            <form.AppField name="name" validators={{ onChange: subjectNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="school"
                  label={t("subjects.name")}
                  maxLength={SCHOOL_NAME_MAX}
                  placeholder={t("subjects.namePlaceholder")}
                  autoFocus
                />
              )}
            </form.AppField>
            <FieldRow className="grid grid-cols-2 gap-3">
              <form.AppField name="shortName" validators={{ onChange: subjectShortNameRule }}>
                {(field) => (
                  <field.TextField
                    namespace="school"
                    label={t("subjects.shortName")}
                    maxLength={SUBJECT_SHORT_NAME_MAX}
                    placeholder={t("subjects.shortNamePlaceholder")}
                  />
                )}
              </form.AppField>
              <form.AppField name="emoji" validators={{ onChange: subjectEmojiRule }}>
                {(field) => (
                  <field.TextField
                    namespace="school"
                    label={t("subjects.emoji")}
                    maxLength={32}
                    placeholder="📐"
                  />
                )}
              </form.AppField>
            </FieldRow>
            <form.AppField name="color">
              {(field) => (
                <div>
                  <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">
                    {t("subjects.color")}
                  </p>
                  <ChoiceGroup
                    label={t("subjects.color")}
                    value={field.state.value}
                    onChange={field.handleChange}
                    className="flex flex-wrap gap-2"
                  >
                    {SUBJECT_COLORS.map((color) => (
                      <Choice
                        key={color}
                        value={color}
                        aria-label={color}
                        className={(checked) =>
                          cn(
                            "grid size-9 place-items-center rounded-full border-2 text-[#17122b]",
                            checked ? "border-ink shadow-pop-sm" : "border-transparent",
                          )
                        }
                        style={{ background: color }}
                      >
                        {field.state.value === color && <Check className="size-4" />}
                      </Choice>
                    ))}
                  </ChoiceGroup>
                </div>
              )}
            </form.AppField>
            <FieldRow className="grid grid-cols-2 gap-3">
              <form.AppField name="teacher" validators={{ onChange: schoolLineRule }}>
                {(field) => (
                  <field.TextField
                    namespace="school"
                    label={t("subjects.teacher")}
                    maxLength={SCHOOL_NAME_MAX}
                  />
                )}
              </form.AppField>
              <form.AppField name="room" validators={{ onChange: schoolLineRule }}>
                {(field) => (
                  <field.TextField
                    namespace="school"
                    label={t("subjects.room")}
                    maxLength={SCHOOL_NAME_MAX}
                  />
                )}
              </form.AppField>
            </FieldRow>
          </form.Form>
        ) : notRead(subjects) ? (
          <NotRead
            query={subjects}
            namespace="school"
            loading={<RowsSkeleton className="h-12" />}
            compact
          />
        ) : list.length === 0 ? (
          <EmptyState emoji="📚" title={t("subjects.empty")} body={t("subjects.emptyBody")} />
        ) : (
          <ul className="-mx-2 flex flex-col">
            {list.map((subject) => (
              <li key={subject.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      id: subject.id,
                      name: subject.name,
                      shortName: subject.shortName,
                      emoji: subject.emoji,
                      color: subject.color,
                      teacher: subject.teacher,
                      room: subject.room,
                    })
                  }
                  className={cn(
                    "flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-surface-2",
                    subject.archived && "opacity-60",
                  )}
                >
                  <SubjectPill subject={subject} />
                  <span className="min-w-0 flex-1 truncate text-sm text-ink-soft">
                    {[subject.teacher, subject.room].filter(Boolean).join(" · ")}
                  </span>
                  {subject.archived && (
                    <span className="shrink-0 text-xs font-bold text-ink-faint">
                      {t("subjects.archived")}
                    </span>
                  )}
                </button>
                {subject.archived && (
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("subjects.restore", { name: subject.name })}
                    onClick={() => restore.mutate(subject)}
                  >
                    <ArchiveRestore className="size-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Dialog>
      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(next) => !next && setRemoving(undefined)}
        title={t("subjects.deleteTitle", { name: removing?.name ?? "" })}
        description={t("subjects.deleteBody")}
        confirmLabel={t("common:actions.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing)}
      />
    </form.AppForm>
  );
}
