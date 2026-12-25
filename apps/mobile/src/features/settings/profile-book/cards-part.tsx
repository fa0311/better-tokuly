import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { identity, maxItems } from "@tokuly/api";
import { isCloseFriends } from "@tokuly/core/friends";
import { AUDIENCES, cardDraftOf, cardList, newCardDraft } from "@tokuly/core/profile";
import {
  CARD_ANSWER_MAX,
  CARD_QUESTION_MAX,
  cardAnswerRule,
  cardQuestionRule,
} from "@tokuly/core/profile/rules";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { Section } from "#/components/page";
import { useCircles } from "#/features/friends/circles";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { NS, type PartProps, SaveBar, usePart, useRowKeys } from "./shared";

const MAX_CARDS = maxItems(identity.ProfileQaCardListSchema, "items") ?? Infinity;

const valuesOf = (extras: identity.ProfileExtras) => ({
  cards: extras.qaCards.map((card) => ({ key: card.id, ...cardDraftOf(card) })),
});

/** 質問カード: a classic question or one of one's own, its answer, who sees it, in an order. */
export function CardsPart({ extras }: PartProps) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const newKey = useRowKeys();
  const prompts = useQuery({
    queryKey: ["identity", "profile-prompts"],
    queryFn: async () => (await profileClient().listProfilePrompts({})).prompts,
    staleTime: Number.POSITIVE_INFINITY,
  });
  const circles = useCircles();
  /** The question chosen for the next card ("" for one's own); not part of what is saved. */
  const [picking, setPicking] = useState("");
  const { base, save } = usePart({ extras });
  const form = useAppForm({
    defaultValues: valuesOf(base),
    onSubmit: async ({ value, formApi }) => {
      try {
        const stored = await save({ qaCards: cardList(value.cards) });
        if (stored) formApi.reset(valuesOf(stored));
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const cards = useStore(form.store, (state) => state.values.cards);

  const promptText = (id: string) => {
    const prompt = prompts.data?.find((each) => each.id === id);
    if (!prompt) return id;
    const { question } = prompt;
    return `${prompt.emoji} ${i18n.language.startsWith("en") ? question?.en : question?.ja}`;
  };
  const used = new Set(cards.map((card) => card.promptId));
  const audiences = [
    ...AUDIENCES.map((name) => ({
      value: name as string,
      label: t(`audience.${name}`),
    })),
    ...(circles.data ?? [])
      .filter((circle) => !isCloseFriends(circle))
      .map((circle) => ({
        value: `circle:${circle.id}`,
        label: t("audience.circle", { name: `${circle.emoji} ${circle.name}`.trim() }),
      })),
  ];
  return (
    <Section title={t("cards.title")} lead={t("cards.lead")}>
      <SentFields sending={submitting} className="">
        <form.AppField name="cards" mode="array">
          {(list) =>
            cards.map((card, index) => (
              <View key={card.key} testID="book-card" className="border-b-4 border-bg">
                <View className="flex-row items-center px-4 pt-3">
                  <Text className="min-w-0 flex-1 font-black text-ink">
                    {card.promptId ? promptText(card.promptId) : t("cards.free")}
                  </Text>
                  <IconButton
                    testID={`book-card-up-${index}`}
                    icon={<ArrowUp size={18} color={colors.ink} />}
                    label={t("cards.up")}
                    disabled={index === 0}
                    onPress={() => list.moveValue(index, index - 1)}
                  />
                  <IconButton
                    testID={`book-card-down-${index}`}
                    icon={<ArrowDown size={18} color={colors.ink} />}
                    label={t("cards.down")}
                    disabled={index === cards.length - 1}
                    onPress={() => list.moveValue(index, index + 1)}
                  />
                  <IconButton
                    testID={`book-card-delete-${index}`}
                    icon={<Trash2 size={18} color={colors.ink} />}
                    label={t("cards.delete")}
                    onPress={() => list.removeValue(index)}
                  />
                </View>
                <View className="gap-3 px-4 pt-2 pb-1">
                  {!card.promptId && (
                    <form.AppField
                      name={`cards[${index}].question`}
                      validators={{ onChange: cardQuestionRule }}
                    >
                      {(field) => (
                        <field.TextField
                          namespace={NS}
                          testID={`book-card-question-${index}`}
                          label={t("cards.question")}
                          maxLength={CARD_QUESTION_MAX}
                        />
                      )}
                    </form.AppField>
                  )}
                  <form.AppField
                    name={`cards[${index}].answer`}
                    validators={{ onChange: cardAnswerRule }}
                  >
                    {(field) => (
                      <field.TextField
                        namespace={NS}
                        testID={`book-card-answer-${index}`}
                        label={t("cards.answer")}
                        maxLength={CARD_ANSWER_MAX}
                        multiline
                      />
                    )}
                  </form.AppField>
                </View>
                <form.AppField name={`cards[${index}].audience`}>
                  {(field) => (
                    <field.Select<string>
                      testID={`book-card-audience-${index}`}
                      label={t("whoSees")}
                      options={audiences}
                    />
                  )}
                </form.AppField>
                <form.AppField name={`cards[${index}].hidden`}>
                  {(field) => (
                    <field.Control>
                      {(hidden: boolean, change) => (
                        <SwitchRow
                          testID={`book-card-hidden-${index}`}
                          label={t("cards.hidden")}
                          value={hidden}
                          onChange={change}
                        />
                      )}
                    </field.Control>
                  )}
                </form.AppField>
              </View>
            ))
          }
        </form.AppField>
        <SelectField<string>
          testID="book-card-pick"
          label={t("cards.pick")}
          value={picking}
          options={[
            { value: "", label: t("cards.freeOption") },
            ...(prompts.data ?? [])
              .filter((prompt) => !used.has(prompt.id))
              .map((prompt) => ({ value: prompt.id, label: promptText(prompt.id) })),
          ]}
          onChange={setPicking}
        />
      </SentFields>
      <form.AppForm>
        <SaveBar
          beside={
            <Button
              testID="book-card-add"
              variant="secondary"
              icon={<Plus size={16} color={colors.ink} />}
              disabled={submitting || cards.length >= MAX_CARDS}
              onPress={() => {
                form.pushFieldValue("cards", { key: newKey(), ...newCardDraft(picking) });
                setPicking("");
              }}
            >
              {t("cards.add")}
            </Button>
          }
        >
          <form.SubmitButton testID="book-cards-save">{t("save")}</form.SubmitButton>
        </SaveBar>
      </form.AppForm>
    </Section>
  );
}
