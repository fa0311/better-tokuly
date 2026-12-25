import { useQueryClient } from "@tanstack/react-query";
import { nextSubjectColor, refreshSchool, SUBJECT_COLORS } from "@tokuly/core/school";
import {
  SCHOOL_NAME_MAX,
  SUBJECT_FIELD_OF_REASON,
  SUBJECT_SHORT_NAME_MAX,
  subjectNameRule,
  subjectShortNameRule,
} from "@tokuly/core/school/rules";
import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { Page, Spinner } from "#/components/page";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { asAccount, NS, timetableClient, useSubjects } from "./data";

/**
 * `/school/subject`: a new subject, its name, short name (for the narrow
 * cells of the grid) and colour, offered round the palette as on the web.
 * Changing and hiding subjects stays on the web.
 */
export function SubjectScreen() {
  const subjects = useSubjects();
  // The colour offered goes round the palette, so the form waits for the list.
  if (subjects.isPending) return <Spinner />;
  return <SubjectForm color={nextSubjectColor(subjects.data?.length ?? 0)} />;
}

function SubjectForm({ color: offered }: { color: string }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { name: "", shortName: "", color: offered },
    onSubmit: async ({ value: { name, shortName, color }, formApi }) => {
      try {
        const answer = await asAccount(() =>
          timetableClient().createSubject({
            name: name.trim(),
            shortName: shortName.trim(),
            color,
          }),
        );
        if (!answer) return;
        refreshSchool(queryClient, "subjects");
        router.back();
      } catch (error) {
        showRefusal(formApi, error, SUBJECT_FIELD_OF_REASON, NS);
      }
    },
  });
  return (
    <Page testID="subject-form">
      <form.AppField name="name" validators={{ onChange: subjectNameRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="subject-name"
            label={t("subjects.name")}
            placeholder={t("subjects.namePlaceholder")}
            maxLength={SCHOOL_NAME_MAX}
            autoFocus
          />
        )}
      </form.AppField>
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
      <form.AppField name="color">
        {(field) => (
          <field.Field label={t("subjects.color")} namespace={NS}>
            {(color: string, change) => (
              <View className="flex-row flex-wrap gap-2">
                {SUBJECT_COLORS.map((option) => {
                  const on = option === color;
                  return (
                    <Pressable
                      key={option}
                      testID={`subject-color-${option.slice(1)}`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={option}
                      onPress={() => change(option)}
                      className={`size-11 items-center justify-center rounded-full border-2 ${on ? "border-ink" : "border-transparent"}`}
                      style={{ backgroundColor: option }}
                    >
                      {on && <Check size={20} color={INK_ON_BRIGHT} />}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </field.Field>
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton testID="subject-save" block size="lg">
          {t("subjects.add")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
