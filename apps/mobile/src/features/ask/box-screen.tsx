import type { ask, common } from "@tokuly/api";
import { router } from "expo-router";
import { Inbox } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { UserFace, UserHandle, UserName } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, Gone, NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useMe } from "#/features/session/store";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useAskForm } from "./ask-form";
import { useAnswers, useBox } from "./data";
import { QaCard } from "./parts";
import { ShareBoxButton } from "./share";
import { WritingPage } from "./writing";

/** `/ask/u/<handle>`: someone's question box. Ask them something, read what they answered. */
export function BoxScreen({ handle }: { handle: string }) {
  const read = useBox(handle);
  if (notRead(read)) return <NotRead query={read} />;
  if (!read.data?.owner) return <Gone />;
  return <Box key={read.data.owner.id} box={read.data} owner={read.data.owner} />;
}

function Box({ box, owner }: { box: ask.QuestionBox; owner: common.UserSummary }) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const me = useMe();
  const answers = useAnswers(owner.id);
  const form = useAskForm(box);
  const isSelf = owner.id === me?.user?.id;
  const questions = answers.data?.pages.flatMap((page) => page.questions) ?? [];

  return (
    <WritingPage testID="ask-box" bar={!isSelf && box.canAsk && form.bar}>
      <View className="flex-row items-center gap-3">
        <UserFace user={owner} size="lg" outlined />
        <View className="min-w-0 flex-1">
          <UserName user={owner} size="xl" />
          <UserHandle user={owner} size="md" className="font-bold text-ink-soft" />
        </View>
      </View>
      <Card tone="sun" className="px-5 py-4">
        <Text
          testID="ask-box-prompt"
          className="text-xl leading-7 font-black"
          style={{ color: INK_ON_BRIGHT }}
        >
          💌 {box.prompt || t("settings.promptPlaceholder")}
        </Text>
      </Card>

      <Card className="p-4">
        {isSelf ? (
          <View className="gap-3">
            <Text className="font-bold text-ink">{t("box.own")}</Text>
            <ShareBoxButton block />
            <Button
              variant="secondary"
              block
              icon={<Inbox size={18} color={colors.ink} />}
              onPress={() => router.push("/ask/inbox")}
            >
              {t("hub.inbox")}
            </Button>
          </View>
        ) : box.canAsk ? (
          form.card
        ) : (
          <View testID="ask-cannot" className="items-center gap-3 py-2">
            <Text className="text-4xl leading-[48px]">{box.open ? "🔐" : "😴"}</Text>
            <Text className="text-center font-black text-ink">
              {box.open ? t("box.friendsOnly") : t("box.closed")}
            </Text>
            {box.open && (
              <Button
                center
                variant="secondary"
                size="sm"
                onPress={() => router.push(`/u/${owner.handle}`)}
              >
                {t("box.addFriend")}
              </Button>
            )}
          </View>
        )}
      </Card>

      <View className="flex-row items-baseline justify-between px-1 pt-2">
        <Heading>{t("box.answers")}</Heading>
        <Text className="text-sm font-bold text-ink-faint">
          {t("box.answersCount", { count: box.answerCount })}
        </Text>
      </View>
      {notRead(answers) ? (
        <NotRead query={answers} compact />
      ) : questions.length === 0 ? (
        isSelf ? (
          <Nothing of="answers" />
        ) : (
          <EmptyState emoji="🫧" title={t("box.answersEmpty")} body={t("box.answersEmptyBody")} />
        )
      ) : (
        <>
          {questions.map((question) => (
            <QaCard key={question.id} question={question} />
          ))}
          <LoadMore button query={answers} />
        </>
      )}
    </WritingPage>
  );
}
