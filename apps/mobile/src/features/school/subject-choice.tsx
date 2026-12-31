import { Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ScrollView } from "#/components/scroll-view";
import { Field } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { NS, useSubjects } from "./data";
import { SubjectPill } from "./parts";
import { SubjectSheet } from "./subject-sheet";

/**
 * The subjects as a row of pills to pick from, with "none" first. A new one is added on the spot
 * (someone who only uses the timer never opens the timetable), and is chosen once it is saved.
 */
export function SubjectChoice({
  value,
  onChange,
  label,
  testID,
}: {
  value: string;
  onChange(id: string): void;
  /** What it is chosen for, where "the subject" does not say it. */
  label?: string;
  /** Each pill's test ID is `<testID>-<subject id>`, "none"'s `<testID>-none`. */
  testID: string;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const list = useSubjects().data ?? [];
  const [adding, setAdding] = useState(false);
  return (
    <Field label={label ?? t("mobile:school.subject")}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2 px-1 py-1">
          <Choice
            testID={`${testID}-none`}
            chosen={value === ""}
            onPress={() => onChange("")}
            label={t("mobile:school.noSubject")}
          >
            <Text className="text-xs font-black text-ink">{t("mobile:school.noSubject")}</Text>
          </Choice>
          {list.map((subject) => (
            <Choice
              key={subject.id}
              testID={`${testID}-${subject.id}`}
              chosen={value === subject.id}
              onPress={() => onChange(subject.id)}
              label={subject.name}
            >
              <SubjectPill subject={subject} />
            </Choice>
          ))}
          <Pressable
            testID={`${testID}-add`}
            accessibilityRole="button"
            onPress={() => setAdding(true)}
            className="h-9 flex-row items-center gap-1 rounded-full border-2 border-dashed border-ink-faint px-3"
          >
            <Plus size={14} color={colors["ink-soft"]} />
            <Text className="text-xs font-black text-ink-soft">{t("subjects.add")}</Text>
          </Pressable>
        </View>
      </ScrollView>
      <SubjectSheet
        opened={adding ? "new" : undefined}
        onClose={() => setAdding(false)}
        onCreated={(subject) => onChange(subject.id)}
      />
    </Field>
  );
}

function Choice({
  chosen,
  onPress,
  label,
  testID,
  children,
}: {
  chosen: boolean;
  onPress(): void;
  label: string;
  testID: string;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected: chosen }}
      onPress={onPress}
      className={`h-9 justify-center rounded-full px-1.5 ${chosen ? "bg-brand-soft border-2 border-brand" : "border-2 border-transparent"}`}
    >
      {children}
    </Pressable>
  );
}
