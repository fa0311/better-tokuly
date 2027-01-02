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
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Heading } from "#/components/block";
import { ColorSwatches } from "#/components/color-swatches";
import { confirm } from "#/components/confirm";
import { savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { NotRead, notRead } from "#/components/page";
import { RemoveButton } from "#/components/remove-button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { asAccount, NS, timetableClient, useSubjects } from "./data";

/** What the sheet is open on: a new subject, or one there is. */
export type SubjectOpened = "new" | school.Subject;

/**
 * A subject: its name, the short name for the narrow cells of the grid, an emoji, a colour, and
 * the usual teacher and room. The same sheet adds one wherever a subject is chosen (`onCreated`
 * chooses it there) and changes or removes one from the list of them.
 */
export function SubjectSheet({
  opened,
  onClose,
  onCreated,
}: {
  /** Unset: closed. */
  opened: SubjectOpened | undefined;
  onClose(): void;
  onCreated?(subject: school.Subject): void;
}) {
  return (
    <Sheet visible={opened !== undefined} onClose={onClose} testID="subject-sheet">
      {opened === "new" ? (
        <NewSubject onClose={onClose} onCreated={onCreated} />
      ) : (
        opened && <SubjectForm key={opened.id} subject={opened} color="" onClose={onClose} />
      )}
    </Sheet>
  );
}

/** The colour offered goes round the palette with the subjects there are, so the form waits for them. */
function NewSubject(props: { onClose(): void; onCreated?(subject: school.Subject): void }) {
  const subjects = useSubjects(true);
  const [offered, setOffered] = useState<string | undefined>(undefined);
  if (offered === undefined && subjects.data) setOffered(nextSubjectColor(subjects.data.length));
  if (offered !== undefined) return <SubjectForm {...props} color={offered} />;
  return notRead(subjects) ? <NotRead query={subjects} namespace={NS} compact /> : null;
}

function SubjectForm({
  subject,
  color: offered,
  onClose,
  onCreated,
}: {
  subject?: school.Subject;
  color: string;
  onClose(): void;
  onCreated?(subject: school.Subject): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const changed = () => refreshSchool(queryClient, "subjects", "timetable", "exams", "assignments");
  const form = useAppForm({
    defaultValues: {
      name: subject?.name ?? "",
      shortName: subject?.shortName ?? "",
      emoji: subject?.emoji ?? "",
      color: subject?.color || offered,
      teacher: subject?.teacher ?? "",
      room: subject?.room ?? "",
    },
    onSubmit: async ({ value, formApi }) => {
      const fields = {
        name: value.name.trim(),
        shortName: value.shortName.trim(),
        emoji: value.emoji.trim(),
        color: value.color,
        teacher: value.teacher.trim(),
        room: value.room.trim(),
      };
      try {
        const answer = await asAccount(
          (): Promise<{ subject?: school.Subject }> =>
            subject
              ? timetableClient().updateSubject({ subjectId: subject.id, ...fields })
              : timetableClient().createSubject(fields),
        );
        if (!answer) return;
        changed();
        if (!subject || savedWhole(formApi, value)) onClose();
        if (!subject && answer.subject) onCreated?.(answer.subject);
      } catch (error) {
        showRefusal(formApi, error, SUBJECT_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const remove = useMutation({
    mutationFn: (subjectId: string) =>
      asAccount(() => timetableClient().deleteSubject({ subjectId })),
    onSuccess: (answer) => {
      if (!answer) return;
      say(SCHOOL_ANSWERS, answer.archived ? "subjects.archivedToast" : "subjects.deletedToast");
      changed();
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return (
    <FormScrollView
      testID="subject-form"
      contentContainerClassName="gap-4 px-1 pb-2"
      footer={
        <>
          <form.AppForm>
            <form.SubmitButton testID="subject-save" block size="lg" disabled={remove.isPending}>
              {t("common:actions.save")}
            </form.SubmitButton>
          </form.AppForm>
          {subject && (
            <RemoveButton
              testID="subject-delete"
              loading={remove.isPending}
              disabled={submitting}
              onPress={() =>
                void confirm({
                  title: t("subjects.deleteTitle", { name: subject.name }),
                  description: t("subjects.deleteBody"),
                  confirmLabel: t("common:actions.delete"),
                  danger: true,
                  send: () => remove.mutateAsync(subject.id),
                })
              }
            >
              {t("common:actions.delete")}
            </RemoveButton>
          )}
        </>
      }
    >
      <Heading>{subject ? t("subjects.edit") : t("subjects.add")}</Heading>
      <form.AppField name="name" validators={{ onChange: subjectNameRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="subject-name"
            label={t("subjects.name")}
            placeholder={t("subjects.namePlaceholder")}
            maxLength={SCHOOL_NAME_MAX}
            autoFocus={!subject}
          />
        )}
      </form.AppField>
      <FieldRow className="flex-row gap-3">
        <View className="flex-1">
          <form.AppField name="shortName" validators={{ onChange: subjectShortNameRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="subject-short-name"
                label={t("subjects.shortName")}
                placeholder={t("subjects.shortNamePlaceholder")}
                maxLength={SUBJECT_SHORT_NAME_MAX}
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="emoji" validators={{ onChange: subjectEmojiRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="subject-emoji"
                label={t("subjects.emoji")}
                placeholder="📐"
                maxLength={32}
              />
            )}
          </form.AppField>
        </View>
      </FieldRow>
      <form.AppField name="color">
        {(field) => (
          <field.Field label={t("subjects.color")} namespace={NS}>
            {(color: string, change) => (
              <ColorSwatches
                testID="subject-color"
                colors={SUBJECT_COLORS}
                value={color}
                // A subject always has a colour: the chosen one pressed again stays.
                onChange={(next) => next && change(next)}
                label={(option) => option}
              />
            )}
          </field.Field>
        )}
      </form.AppField>
      <FieldRow className="flex-row gap-3">
        <View className="flex-1">
          <form.AppField name="teacher" validators={{ onChange: schoolLineRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="subject-teacher"
                label={t("subjects.teacher")}
                maxLength={SCHOOL_NAME_MAX}
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="room" validators={{ onChange: schoolLineRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="subject-room"
                label={t("subjects.room")}
                maxLength={SCHOOL_NAME_MAX}
              />
            )}
          </form.AppField>
        </View>
      </FieldRow>
    </FormScrollView>
  );
}
