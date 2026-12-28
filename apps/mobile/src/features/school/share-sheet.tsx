import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, school } from "@tokuly/api";
import { TIMETABLE_FOR } from "@tokuly/core/audience/school";
import { refreshSchool } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { showRefusal, useAppForm } from "#/components/form";
import { Section } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { say } from "#/lib/say";
import { asAccount, NS, timetableClient } from "./data";

/** Who may see a term: nobody, chosen friends, or every friend. */
export function ShareTermSheet({
  term,
  visible,
  onClose,
}: {
  term: school.Term;
  visible: boolean;
  onClose(): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="term-share">
      {visible && <ShareForm key={term.id} term={term} onDone={onClose} />}
    </Sheet>
  );
}

function ShareForm({ term, onDone }: { term: school.Term; onDone(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      audience: (term.audience || school.TimetableAudience.NOBODY) as school.TimetableAudience,
      chosen: term.sharedWith as common.UserSummary[],
    },
    onSubmit: async ({ value: { audience, chosen }, formApi }) => {
      try {
        const answer = await asAccount(() =>
          timetableClient().updateTerm({
            termId: term.id,
            audience,
            sharedWith: {
              userIds:
                audience === school.TimetableAudience.CHOSEN ? chosen.map((user) => user.id) : [],
            },
          }),
        );
        if (!answer) return;
        say(
          SCHOOL_ANSWERS,
          audience === school.TimetableAudience.NOBODY ? "share.savedPrivate" : "share.saved",
        );
        refreshSchool(queryClient, "timetable");
        onDone();
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { audience, chosen } = useStore(form.store, (state) => state.values);
  const some = audience === school.TimetableAudience.CHOSEN;
  return (
    <FormScrollView contentContainerClassName="gap-4 px-1 pb-2">
      <View className="gap-0.5">
        <Text className="text-xl font-black text-ink">{t("share.title")}</Text>
        <Text className="text-sm text-ink-soft">{t("share.lead", { name: term.name })}</Text>
      </View>
      <Section>
        <AudienceField
          testID="term-share-audience"
          open
          offer={TIMETABLE_FOR}
          value={audience}
          onChange={(next) => form.setFieldValue("audience", next)}
          note={t(
            audience === school.TimetableAudience.NOBODY
              ? "share.nobodyHint"
              : "share.freeTogether",
          )}
          people={
            <PeopleField
              testID="term-share-friend"
              title={t("mobile:school.chooseFriends")}
              picked={chosen}
              onChange={(users) => form.setFieldValue("chosen", users)}
              startOpen={chosen.length === 0}
            />
          }
        />
      </Section>
      <form.AppForm>
        <form.SubmitButton
          testID="term-share-save"
          block
          size="lg"
          disabled={some && chosen.length === 0}
        >
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
    </FormScrollView>
  );
}
