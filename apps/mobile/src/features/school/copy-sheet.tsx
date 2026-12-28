import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { school } from "@tokuly/api";
import { refreshSchool } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { SCHOOL_NAME_MAX, termNameRule } from "@tokuly/core/school/rules";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { NotRead, notRead, Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { say } from "#/lib/say";
import { asAccount, NS, timetableClient, useTerms } from "./data";

/** A friend's shared term copied into the caller's account: as a new term, or into one there is. */
export function CopyTermSheet({
  visible,
  onClose,
  ...copied
}: {
  visible: boolean;
  onClose(): void;
  friendId: string;
  /** What the viewer calls the friend. */
  name: string;
  term: school.Term;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="term-copy">
      {visible && <CopyForm {...copied} onDone={onClose} />}
    </Sheet>
  );
}

const NEW = "new";

function CopyForm({
  friendId,
  name: friend,
  term,
  onDone,
}: {
  friendId: string;
  name: string;
  term: school.Term;
  onDone(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const terms = useTerms();
  const form = useAppForm({
    defaultValues: { target: NEW, name: term.name, overwrite: false },
    onSubmit: async ({ value: { target, name, overwrite }, formApi }) => {
      const into = target === NEW ? "" : target;
      try {
        const answer = await asAccount(() =>
          timetableClient().copyFriendTimetable({
            userId: friendId,
            termId: term.id,
            targetTermId: into,
            name: into ? "" : name.trim(),
            overwrite: into !== "" && overwrite,
          }),
        );
        if (!answer) return;
        say(
          SCHOOL_ANSWERS,
          "copy.done",
          { count: answer.copiedEntryCount },
          { detail: answer.skippedEntryCount > 0 && { count: answer.skippedEntryCount } },
        );
        refreshSchool(queryClient, "timetable", "subjects");
        onDone();
        router.push({ pathname: "/school/timetable", params: { term: answer.term?.id ?? "" } });
      } catch (error) {
        showRefusal(formApi, error, { TERM_NAME_INVALID: "name" }, NS);
      }
    },
  });
  const target = useStore(form.store, (state) => state.values.target);
  if (notRead(terms)) return <NotRead query={terms} namespace={NS} compact />;
  const own = terms.data ?? [];
  return (
    <FormScrollView contentContainerClassName="gap-4 px-1 pb-2">
      <View className="gap-0.5">
        <Text className="text-xl font-black text-ink">{t("copy.title")}</Text>
        <Text className="text-sm text-ink-soft">{t("copy.lead", { name: friend })}</Text>
      </View>
      {own.length > 0 && (
        <Section>
          <SelectField
            testID="copy-into"
            label={t("copy.into")}
            value={target}
            onChange={(value) => form.setFieldValue("target", value)}
            options={[
              { value: NEW, label: t("copy.newTerm") },
              ...own.map((item) => ({
                value: item.id,
                label: item.name,
                hint: t("copy.existingHint"),
              })),
            ]}
          />
        </Section>
      )}
      {target === NEW ? (
        <form.AppField name="name" validators={{ onChange: termNameRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="copy-name"
              label={t("terms.name")}
              maxLength={SCHOOL_NAME_MAX}
            />
          )}
        </form.AppField>
      ) : (
        <Section>
          <form.AppField name="overwrite">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow
                    testID="copy-overwrite"
                    label={t("copy.overwrite")}
                    hint={t("copy.overwriteHint")}
                    value={value}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        </Section>
      )}
      <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
        {t("copy.note")}
      </Text>
      <form.AppForm>
        <form.SubmitButton testID="copy-save" block size="lg">
          {t("copy.action")}
        </form.SubmitButton>
      </form.AppForm>
    </FormScrollView>
  );
}
