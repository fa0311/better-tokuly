import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import {
  changeKindKey,
  changeKinds,
  changeRequest,
  classStatusKey,
  dayLabel,
  newChangeDraft,
  periodHasClass,
  refreshSchool,
} from "@tokuly/core/school";
import {
  CHANGE_FIELD_OF_REASON,
  moveProblem,
  SCHOOL_MEMO_MAX,
  SCHOOL_NAME_MAX,
  schoolLineRule,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { showRefusal, useAppForm } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Row, Section } from "#/components/row";
import { Sheet } from "#/components/sheet";
import { Field, FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { asAccount, NS, timetableClient } from "./data";
import { DayInput } from "./day-input";
import { OnePlace } from "./parts";
import { SubjectChoice } from "./subject-choice";

/**
 * One period of one date, opened from the day's classes: a one-off change
 * (休講, a move, another subject or room, 補講), or a change made before
 * taken back. The usual timetable stays as it is. The draft and its
 * request are `@tokuly/core/school`'s, as on the web.
 */
export function ChangeSheet({
  day,
  period,
  onClose,
}: {
  day: school.TimetableDay;
  /** Unset: closed. */
  period: number | undefined;
  onClose(): void;
}) {
  return (
    <Sheet visible={period !== undefined} onClose={onClose} testID="school-change">
      {period !== undefined && (
        // Another period is another form.
        <ChangeForm key={`${day.date}-${period}`} day={day} period={period} onDone={onClose} />
      )}
    </Sheet>
  );
}

function ChangeForm({
  day,
  period,
  onDone,
}: {
  day: school.TimetableDay;
  period: number;
  onDone(): void;
}) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [opened] = useState(() => newChangeDraft(day, period));
  const changes = day.classes.filter((item) => item.period === period && item.changeId);
  const failed = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));
  const done = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "timetable");
    onDone();
  };
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      try {
        done(
          await asAccount(() =>
            timetableClient().createTimetableChange(changeRequest(day, period, value)),
          ),
        );
      } catch (error) {
        showRefusal(formApi, error, CHANGE_FIELD_OF_REASON, NS);
      }
    },
  });
  const { kind, subjectId, toPeriod } = useStore(form.store, (state) => state.values);
  const undo = useMutation({
    mutationFn: (changeId: string) =>
      asAccount(() => timetableClient().deleteTimetableChange({ changeId })),
    onSuccess: done,
    onError: failed,
  });
  const kinds = changeKinds(periodHasClass(day, period));
  const withClass = kind === school.ChangeKind.REPLACED || kind === school.ChangeKind.EXTRA;

  return (
    <FormScrollView
      contentContainerClassName="gap-4 pb-4"
      footer={
        <form.AppForm>
          <form.SubmitButton
            testID="change-save"
            block
            disabled={(kind === school.ChangeKind.EXTRA && !subjectId) || undo.isPending}
          >
            {t("change.save")}
          </form.SubmitButton>
        </form.AppForm>
      }
    >
      <Heading lead={t("change.lead")}>
        {t("change.title", { date: dayLabel(day.date, i18n.language), period })}
      </Heading>
      {changes.length > 0 && (
        <Section>
          {changes.map((item) => (
            <Row
              key={item.changeId}
              title={`${t(`day.status.${classStatusKey(item.status) ?? "replaced"}`)} · ${item.subject?.name}`}
            >
              <Button
                testID={`change-undo-${item.changeId}`}
                size="sm"
                variant="secondary"
                loading={undo.isPending}
                onPress={() => undo.mutate(item.changeId)}
              >
                {t("change.undo")}
              </Button>
            </Row>
          ))}
        </Section>
      )}
      {kinds.length > 1 && (
        <Chips
          label={t("change.kind")}
          testID="change-kind"
          value={kind}
          options={kinds.map((value) => ({
            value,
            label: t(`change.${changeKindKey(value)}`),
          }))}
          onChange={(next) => {
            form.setFieldValue("kind", next);
            // What was wrong with a move is no matter of another kind.
            if (next !== school.ChangeKind.MOVED) void form.validateField("toDate", "change");
          }}
        />
      )}
      {/* As high as the kind with the most to fill in: the kinds stay under the finger that goes through them. */}
      <OnePlace
        shown={withClass ? "class" : kind === school.ChangeKind.MOVED ? "moved" : "cancelled"}
        faces={[
          ...(kinds.includes(school.ChangeKind.MOVED)
            ? [
                {
                  key: "cancelled" as const,
                  face: (
                    <Text className="px-1 text-sm text-ink-soft">{t("change.cancelledHint")}</Text>
                  ),
                },
                {
                  key: "moved" as const,
                  face: (
                    <View className="gap-4">
                      <form.AppField
                        name="toDate"
                        validators={{
                          // Laid out also while another kind is chosen, and right then whatever it says.
                          onChange: ({ value, fieldApi: { form } }) =>
                            form.state.values.kind === school.ChangeKind.MOVED
                              ? moveProblem(
                                  { ...form.state.values, toDate: value },
                                  day.date,
                                  period,
                                )
                              : undefined,
                        }}
                      >
                        {(field) => (
                          <field.Field label={t("change.toDate")} namespace={NS}>
                            {(day: string, change, wrong) => (
                              <DayInput
                                testID="change-to-date"
                                label={t("change.toDate")}
                                value={day}
                                onChange={change}
                                wrong={wrong}
                              />
                            )}
                          </field.Field>
                        )}
                      </form.AppField>
                      <Chips
                        label={t("change.toPeriod")}
                        testID="change-to-period"
                        value={toPeriod}
                        options={day.periods.map((item) => ({
                          value: item.number,
                          label: t("day.period", { period: item.number }),
                        }))}
                        onChange={(next) => {
                          form.setFieldValue("toPeriod", next);
                          // The date is wrong or right with the period.
                          void form.validateField("toDate", "change");
                        }}
                      />
                    </View>
                  ),
                },
              ]
            : []),
          {
            key: "class" as const,
            face: (
              <View className="gap-4">
                <SubjectChoice
                  testID="change-subject"
                  label={
                    kind === school.ChangeKind.EXTRA
                      ? t("subjects.one")
                      : t("change.replacedSubject")
                  }
                  value={subjectId}
                  onChange={(next) => form.setFieldValue("subjectId", next)}
                />
                <FieldRow className="flex-row gap-3">
                  <View className="flex-1">
                    <form.AppField name="teacher" validators={{ onChange: schoolLineRule }}>
                      {(field) => (
                        <field.TextField
                          namespace={NS}
                          testID="change-teacher"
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
                          testID="change-room"
                          label={t("subjects.room")}
                          maxLength={SCHOOL_NAME_MAX}
                        />
                      )}
                    </form.AppField>
                  </View>
                </FieldRow>
              </View>
            ),
          },
        ]}
      />
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="change-memo"
            label={t("timetable.memo")}
            maxLength={SCHOOL_MEMO_MAX}
          />
        )}
      </form.AppField>
    </FormScrollView>
  );
}

/** One of a few choices, as a row of chips. */
function Chips<T extends string | number>({
  label,
  testID,
  value,
  options,
  onChange,
}: {
  label: string;
  testID: string;
  value: T;
  options: { value: T; label: string }[];
  onChange(value: T): void;
}) {
  return (
    <Field label={label}>
      <ChoiceChips
        wrap
        testID={testID}
        label={label}
        options={options}
        value={value}
        onChange={onChange}
      />
    </Field>
  );
}
