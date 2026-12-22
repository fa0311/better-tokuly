import { useQuery } from "@tanstack/react-query";
import { create, identity, maxItems } from "@tokuly/api";
import { isCloseFriends } from "@tokuly/core/friends";
import { AUDIENCES, cardAudienceRef, cardAudienceValue } from "@tokuly/core/profile";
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
import { SelectField, SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { Section } from "#/components/page";
import { moved } from "#/components/sortable";
import { useCircles } from "#/features/friends/circles";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import {
  allValid,
  changeRow,
  NS,
  type PartProps,
  RuleField,
  SaveBar,
  useRowKeys,
  useSavePart,
} from "./shared";

const MAX_CARDS = maxItems(identity.ProfileQaCardListSchema, "items") ?? Infinity;

const draftOf = (extras: identity.ProfileExtras) =>
  extras.qaCards.map((card) => ({
    key: card.id,
    id: card.id,
    promptId: card.promptId,
    question: card.promptId ? "" : (card.question?.ja ?? ""),
    answer: card.answer,
    /** An audience name or `circle:<id>`. */
    audience: cardAudienceValue(card.audience),
    hidden: card.hidden,
  }));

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
  const [cards, setCards] = useState(() => draftOf(extras));
  const [picking, setPicking] = useState("");
  const [tried, setTried] = useState(false);
  const save = useSavePart({ extras }, (saved) => {
    setCards(draftOf(saved));
    setTried(false);
  });

  const promptText = (id: string) => {
    const prompt = prompts.data?.find((each) => each.id === id);
    if (!prompt) return id;
    const { question } = prompt;
    return `${prompt.emoji} ${i18n.language.startsWith("en") ? question?.en : question?.ja}`;
  };
  const used = new Set(cards.map((card) => card.promptId));
  const audiences = [
    ...AUDIENCES.map((name) => ({ value: name as string, label: t(`audience.${name}`) })),
    ...(circles.data ?? [])
      .filter((circle) => !isCloseFriends(circle))
      .map((circle) => ({
        value: `circle:${circle.id}`,
        label: t("audience.circle", { name: `${circle.emoji} ${circle.name}`.trim() }),
      })),
  ];
  const submit = () => {
    setTried(true);
    const valid = allValid(
      cards.flatMap((card) => [
        ...(card.promptId ? [] : [[cardQuestionRule, card.question] as const]),
        [cardAnswerRule, card.answer] as const,
      ]),
    );
    if (!valid) return;
    save.mutate({
      patch: {
        qaCards: create(identity.ProfileQaCardListSchema, {
          items: cards.map(({ id, promptId, question, answer, hidden, audience }) => ({
            id,
            promptId,
            question,
            answer,
            hidden,
            audience: cardAudienceRef(audience),
          })),
        }),
      },
    });
  };
  return (
    <Section title={t("cards.title")} lead={t("cards.lead")}>
      {cards.map((card, index) => {
        const change = (patch: Partial<typeof card>) =>
          setCards((now) => changeRow(now, card.key, patch));
        return (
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
                onPress={() => setCards((now) => moved(now, index, index - 1))}
              />
              <IconButton
                testID={`book-card-down-${index}`}
                icon={<ArrowDown size={18} color={colors.ink} />}
                label={t("cards.down")}
                disabled={index === cards.length - 1}
                onPress={() => setCards((now) => moved(now, index, index + 1))}
              />
              <IconButton
                testID={`book-card-delete-${index}`}
                icon={<Trash2 size={18} color={colors.ink} />}
                label={t("cards.delete")}
                onPress={() => setCards((now) => now.filter((each) => each.key !== card.key))}
              />
            </View>
            <View className="gap-3 px-4 pt-2 pb-1">
              {!card.promptId && (
                <RuleField
                  testID={`book-card-question-${index}`}
                  rule={cardQuestionRule}
                  tried={tried}
                  label={t("cards.question")}
                  value={card.question}
                  onChangeText={(question) => change({ question })}
                  maxLength={CARD_QUESTION_MAX}
                />
              )}
              <RuleField
                testID={`book-card-answer-${index}`}
                rule={cardAnswerRule}
                tried={tried}
                label={t("cards.answer")}
                value={card.answer}
                onChangeText={(answer) => change({ answer })}
                maxLength={CARD_ANSWER_MAX}
                multiline
              />
            </View>
            <SelectField<string>
              testID={`book-card-audience-${index}`}
              label={t("whoSees")}
              value={card.audience}
              options={audiences}
              onChange={(audience) => change({ audience })}
            />
            <SwitchRow
              testID={`book-card-hidden-${index}`}
              label={t("cards.hidden")}
              value={card.hidden}
              onChange={(hidden) => change({ hidden })}
            />
          </View>
        );
      })}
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
      <SaveBar testID="book-cards-save" saving={save.isPending} onPress={submit}>
        <Button
          testID="book-card-add"
          variant="secondary"
          icon={<Plus size={16} color={colors.ink} />}
          disabled={cards.length >= MAX_CARDS}
          onPress={() => {
            const card = {
              key: newKey(),
              id: "",
              promptId: picking,
              question: "",
              answer: "",
              audience: "PUBLIC",
              hidden: false,
            };
            setCards((now) => [...now, card]);
            setPicking("");
          }}
        >
          {t("cards.add")}
        </Button>
      </SaveBar>
    </Section>
  );
}
