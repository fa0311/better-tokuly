import { useQueryClient } from "@tanstack/react-query";
import { ask } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { askKeys } from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { confirm } from "#/components/confirm";
import { UserFace, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { boxAs, stillActive, useAskedQuestions } from "./data";
import { Age, Picture, showAskError } from "./parts";

/**
 * `/ask/sent`: the asker's side. Each question is "waiting" or "answered",
 * nothing else: whatever else became of it is the owner's business.
 */
export function SentScreen() {
  const query = useAskedQuestions();
  const questions = query.data?.pages.flatMap((page) => page.questions) ?? [];
  return (
    <ScrollView
      testID="ask-sent-list"
      className="flex-1 bg-bg"
      contentContainerClassName="gap-3 px-4 pt-4 pb-12"
      refreshControl={<PullRefreshControl refresh={() => query.refetch()} />}
    >
      {notRead(query) ? (
        <NotRead query={query} />
      ) : questions.length === 0 ? (
        <Nothing of="questionsSent" />
      ) : (
        <>
          {questions.map((question) => (
            <SentRow key={question.id} question={question} />
          ))}
          <LoadMore button query={query} />
        </>
      )}
    </ScrollView>
  );
}

function SentRow({ question }: { question: ask.Question }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const answered = question.sentState === ask.SentState.ANSWERED;
  const owner = question.owner;

  const withdraw = () =>
    void confirm({
      title: t("sent.confirmWithdraw.title"),
      description: t("sent.confirmWithdraw.body"),
      confirmLabel: t("sent.confirmWithdraw.confirm"),
      danger: true,
      send: async () => {
        const { account, client } = boxAs();
        try {
          await client.withdrawQuestion({ questionId: question.id });
          if (stillActive(account)) say(ASK_ANSWERS, "sent.withdrawn");
        } catch (error) {
          if (stillActive(account)) showAskError(error);
          return REFUSED;
        } finally {
          // Also after a failure: "already answered" means the list is out of date.
          if (stillActive(account)) void queryClient.invalidateQueries({ queryKey: askKeys.asked });
        }
      },
    });

  const signed = !question.anonymous && (
    <Text className="shrink text-xs font-bold text-ink-soft">{`🙋 ${t("sent.signed")}`}</Text>
  );
  return (
    <Card testID="ask-sent-row" className="gap-2 px-4 pt-3.5 pb-3">
      <View className="flex-row items-center gap-2">
        {owner && (
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push(`/ask/u/${owner.handle}`)}
            className="min-w-0 shrink flex-row items-center gap-1.5"
          >
            <UserFace link={false} user={owner} size="xs" />
            <Text numberOfLines={1} className="shrink text-sm font-black text-ink">
              {t("sent.to", { name: nameOf({ user: owner }) })}
            </Text>
          </Pressable>
        )}
        <View className="flex-1" />
        <Age at={question.createdAt} />
      </View>
      <Text className="text-base leading-6 font-black text-ink">{question.text}</Text>
      <Picture image={question.image} mine small />
      {/* That it was signed stands beside its state: over the question it cut the name. */}
      <View className="mt-1 flex-row items-center gap-2">
        {answered ? (
          <>
            <Button
              testID="ask-sent-state"
              variant="lime"
              size="sm"
              onPress={() => router.push(`/ask/q/${question.id}`)}
              icon={<Text>🎉</Text>}
            >
              {t("sent.answered")}
            </Button>
            {signed}
          </>
        ) : (
          <>
            <Text testID="ask-sent-state" className="text-sm font-black text-ink-soft">
              ⏳ {t("sent.waiting")}
            </Text>
            {signed}
            <View className="flex-1" />
            <Button testID="ask-withdraw" variant="ghost" size="sm" onPress={withdraw}>
              {t("sent.withdraw")}
            </Button>
          </>
        )}
      </View>
    </Card>
  );
}
