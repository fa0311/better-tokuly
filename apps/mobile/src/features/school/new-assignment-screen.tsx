import { useQueryClient } from "@tanstack/react-query";
import { fromDate } from "@tokuly/api";
import { zonedMoment } from "@tokuly/core/format";
import { addDays, refreshSchool } from "@tokuly/core/school";
import {
  ASSIGNMENT_FIELD_OF_REASON,
  ASSIGNMENT_TITLE_MAX,
  assignmentTitleRule,
} from "@tokuly/core/school/rules";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Page, Section } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { asAccount, assignmentClient, NS, useAccountNow } from "./data";

/** How many days from the account's today an assignment is due, by the chip that says so. */
const DUE_DAYS = { today: 0, tomorrow: 1, dayAfter: 2, nextWeek: 7 } as const;
type DueDay = keyof typeof DUE_DAYS;

/**
 * `/school/new-assignment`: what to do and by which day (23:59 of it, on the
 * account's calendar), reminded unless switched off. The subject, a time of
 * day and a memo are set by editing it (`edit-assignment-screen.tsx`).
 */
export function NewAssignmentScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { date: today, zone } = useAccountNow(60_000);
  const form = useAppForm({
    defaultValues: { title: "", due: "tomorrow" as DueDay, remind: true },
    onSubmit: async ({ value: { title, due, remind }, formApi }) => {
      const dueAt = new Date(zonedMoment(addDays(today, DUE_DAYS[due]), 23 * 60 + 59, zone));
      try {
        const answer = await asAccount(() =>
          assignmentClient().createAssignment({
            title: title.trim(),
            dueAt: fromDate(dueAt),
            remind,
          }),
        );
        if (!answer) return;
        refreshSchool(queryClient, "assignments");
        router.back();
      } catch (error) {
        showRefusal(formApi, error, ASSIGNMENT_FIELD_OF_REASON, NS);
      }
    },
  });
  return (
    <Page testID="new-assignment">
      <form.AppField name="title" validators={{ onChange: assignmentTitleRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="assignment-title"
            label={t("assignments.titleField")}
            placeholder={t("assignments.titlePlaceholder")}
            maxLength={ASSIGNMENT_TITLE_MAX}
            autoFocus
          />
        )}
      </form.AppField>
      {/* No rule of its own: the server says when a day is too far, and choosing another answers it. */}
      <form.AppField name="due" validators={{ onChange: () => undefined }}>
        {(field) => (
          <field.Field
            label={t("mobile:school.dueOn")}
            hint={t("mobile:school.dueHint")}
            namespace={NS}
          >
            {(due: DueDay, change) => (
              <>
                <View className="flex-row flex-wrap gap-2">
                  {(Object.keys(DUE_DAYS) as DueDay[]).map((key) => {
                    const chosen = key === due;
                    return (
                      <Pressable
                        key={key}
                        testID={`assignment-due-${key}`}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: chosen }}
                        onPress={() => change(key)}
                        className={`h-10 justify-center rounded-full px-4 ${chosen ? "bg-ink" : "bg-surface"}`}
                        style={chosen ? sticker(colors, "sm") : undefined}
                      >
                        <Text className={`font-black ${chosen ? "text-surface" : "text-ink"}`}>
                          {t(`mobile:school.dueDays.${key}`)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
          </field.Field>
        )}
      </form.AppField>
      <Section>
        <form.AppField name="remind">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  testID="assignment-remind"
                  label={t("assignments.remind")}
                  hint={t("assignments.remindHint")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </Section>
      <form.AppForm>
        <form.SubmitButton testID="assignment-save" block size="lg">
          {t("assignments.addAction")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
