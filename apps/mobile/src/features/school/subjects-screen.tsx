import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { school } from "@tokuly/api";
import { refreshSchool } from "@tokuly/core/school";
import { ArchiveRestore, Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { EmptyState, NotRead, notRead, Page, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { asAccount, NS, timetableClient, useSubjects } from "./data";
import { SubjectPill } from "./parts";
import { type SubjectOpened, SubjectSheet } from "./subject-sheet";

/** `/school/subjects`: the caller's subjects, to add, change or remove, and to bring back one put away. */
export function SubjectsScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const subjects = useSubjects(true);
  const [opened, setOpened] = useState<SubjectOpened | undefined>(undefined);
  const restore = useMutation({
    mutationFn: (subject: school.Subject) =>
      asAccount(() => timetableClient().updateSubject({ subjectId: subject.id, archived: false })),
    onSuccess: (answer) => {
      if (answer) refreshSchool(queryClient, "subjects", "timetable", "exams", "assignments");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  if (notRead(subjects))
    return <NotRead query={subjects} namespace={NS} testID="school-subjects-failed" />;
  const list = subjects.data ?? [];
  return (
    <Page testID="school-subjects" refresh={() => subjects.refetch()}>
      <Button
        testID="subjects-add"
        block
        icon={<Plus size={18} color={colors["on-brand"]} />}
        onPress={() => setOpened("new")}
      >
        {t("subjects.add")}
      </Button>
      {list.length === 0 ? (
        <EmptyState emoji="📚" title={t("subjects.empty")} body={t("subjects.emptyBody")} />
      ) : (
        <Section>
          {list.map((subject) => (
            <View
              key={subject.id}
              className="min-h-14 flex-row items-center gap-2 border-b border-line pr-2"
            >
              <Pressable
                testID={`subject-${subject.name}`}
                accessibilityRole="button"
                accessibilityHint={t("subjects.edit")}
                onPress={() => setOpened(subject)}
                className={`min-h-14 flex-1 flex-row items-center gap-3 px-4 active:bg-surface-2 ${subject.archived ? "opacity-60" : ""}`}
              >
                <View className="max-w-[60%]">
                  <SubjectPill subject={subject} />
                </View>
                <Text numberOfLines={1} className="flex-1 text-sm text-ink-soft">
                  {[subject.teacher, subject.room].filter(Boolean).join(" · ")}
                </Text>
                {subject.archived && (
                  <Text className="text-xs font-bold text-ink-faint">{t("subjects.archived")}</Text>
                )}
              </Pressable>
              {subject.archived && (
                <IconButton
                  testID={`subject-restore-${subject.name}`}
                  label={t("subjects.restore", { name: subject.name })}
                  icon={<ArchiveRestore size={20} color={colors.ink} />}
                  disabled={restore.isPending}
                  onPress={() => restore.mutate(subject)}
                />
              )}
            </View>
          ))}
        </Section>
      )}
      <SubjectSheet opened={opened} onClose={() => setOpened(undefined)} />
    </Page>
  );
}
