import { useMutation } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import type { GridEntry, Slot } from "@tokuly/core/school";
import {
  SCHOOL_MEMO_MAX,
  SCHOOL_NAME_MAX,
  schoolLineRule,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { ChoiceChips } from "#/components/choice-chips";
import { savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { RemoveButton } from "#/components/remove-button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { asAccount, NS, timetableClient } from "./data";

/**
 * A slot of the timetable, opened from the grid: its class's room, teacher and memo (the memo
 * only the caller sees), saved as the class of the same slot; or the class taken out. A slot with
 * a class in each of the A and B weeks offers both.
 */
export function EntrySheet({
  slot,
  termId,
  onClose,
  onChanged,
}: {
  /** Unset: closed. */
  slot: Slot | undefined;
  termId: string;
  onClose(): void;
  onChanged(): void;
}) {
  return (
    <Sheet visible={Boolean(slot)} onClose={onClose} testID="timetable-entry">
      {slot && (
        <SlotForm
          slot={slot}
          termId={termId}
          onDone={() => {
            onChanged();
            onClose();
          }}
        />
      )}
    </Sheet>
  );
}

function SlotForm({ slot, ...form }: { slot: Slot; termId: string; onDone(): void }) {
  const { t } = useTranslation(NS);
  const classes = [slot.every, slot.a, slot.b].filter((entry): entry is GridEntry =>
    Boolean(entry),
  );
  const [chosen, setChosen] = useState(classes[0]?.id);
  const entry = classes.find((item) => item.id === chosen) ?? classes[0];
  if (!entry) return null;
  return (
    // Another class is another form.
    <EntryForm key={entry.id} entry={entry} {...form}>
      {classes.length > 1 && (
        <ChoiceChips
          wrap
          testID="entry-week"
          label={t("timetable.pattern")}
          value={entry.weekPattern}
          onChange={(pattern) =>
            setChosen(classes.find((item) => item.weekPattern === pattern)?.id)
          }
          options={classes.map((item) => ({
            value: item.weekPattern,
            label:
              item.weekPattern === school.WeekPattern.B
                ? t("timetable.weekB")
                : t("timetable.weekA"),
          }))}
        />
      )}
    </EntryForm>
  );
}

function EntryForm({
  entry,
  termId,
  onDone,
  children,
}: {
  entry: GridEntry;
  termId: string;
  onDone(): void;
  /** What stands over the fields. */
  children: ReactNode;
}) {
  const { t } = useTranslation(NS);
  const form = useAppForm({
    defaultValues: { room: entry.room, teacher: entry.teacher, memo: entry.memo },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount(() =>
          timetableClient().putTimetableEntries({
            termId,
            entries: [
              {
                weekday: entry.weekday,
                period: entry.period,
                weekPattern: entry.weekPattern || school.WeekPattern.EVERY,
                subjectId: entry.subject?.id ?? "",
                room: value.room.trim(),
                teacher: value.teacher.trim(),
                color: entry.color,
                memo: value.memo.trim(),
              },
            ],
          }),
        );
        if (answer && savedWhole(formApi, value)) onDone();
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const remove = useMutation({
    mutationFn: () =>
      asAccount(() => timetableClient().deleteTimetableEntries({ termId, entryIds: [entry.id] })),
    onSuccess: (answer) => answer && onDone(),
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return (
    <FormScrollView
      contentContainerClassName="gap-4"
      footer={
        <>
          <form.AppForm>
            <form.SubmitButton testID="entry-save" block disabled={remove.isPending}>
              {t("mobile:school.saveClass")}
            </form.SubmitButton>
          </form.AppForm>
          <RemoveButton
            testID="entry-remove"
            loading={remove.isPending}
            disabled={submitting || remove.isPending}
            onPress={() => remove.mutate()}
          >
            {t("timetable.removeClass")}
          </RemoveButton>
        </>
      }
    >
      {children}
      <View className="gap-0.5">
        <Heading>
          {entry.subject?.emoji ? `${entry.subject.emoji} ` : ""}
          {entry.subject?.name}
        </Heading>
        <Text className="text-sm font-bold text-ink-soft">
          {t("timetable.slotLabel", {
            weekday: t(`weekdays.long.${entry.weekday}`),
            period: entry.period,
          })}
          {entry.weekPattern === school.WeekPattern.A
            ? ` · ${t("timetable.weekA")}`
            : entry.weekPattern === school.WeekPattern.B
              ? ` · ${t("timetable.weekB")}`
              : ""}
        </Text>
      </View>
      <form.AppField name="room" validators={{ onChange: schoolLineRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="entry-room"
            label={t("subjects.room")}
            placeholder={entry.subject?.room}
            maxLength={SCHOOL_NAME_MAX}
          />
        )}
      </form.AppField>
      <form.AppField name="teacher" validators={{ onChange: schoolLineRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="entry-teacher"
            label={t("subjects.teacher")}
            placeholder={entry.subject?.teacher}
            maxLength={SCHOOL_NAME_MAX}
          />
        )}
      </form.AppField>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="entry-memo"
            label={t("timetable.memo")}
            hint={t("timetable.memoHint")}
            maxLength={SCHOOL_MEMO_MAX}
            multiline
          />
        )}
      </form.AppField>
    </FormScrollView>
  );
}
