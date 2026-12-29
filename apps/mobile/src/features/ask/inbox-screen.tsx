import { useQueryClient } from "@tanstack/react-query";
import { ask } from "@tokuly/api";
import { INBOX, type InboxTab, inboxTabs, rememberCounts, SeenQuestions } from "@tokuly/core/ask";
import { useIsFocused } from "expo-router";
import { Archive, ArchiveRestore, MoreHorizontal, PenLine } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SwipeableRow } from "#/components/swipeable-row";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { boxAs, stillActive, useInbox, useInboxCounts } from "./data";
import { Age, Picture, QaCard, Sender } from "./parts";
import { useQuestionActions } from "./question-actions";
import { useShareBox } from "./share";

/** `/ask/inbox`: the owner's new, answered, archived and filtered questions. */
export function InboxScreen() {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<InboxTab>("inbox");
  const counts = useInboxCounts().data;
  // Unread is quiet: only to mark what was seen; `Folder` reads the same and says it.
  const query = useInbox(INBOX[tab].folder);

  // Only while the inbox is in front: a question arriving under the answer screen is not seen yet.
  const focused = useIsFocused();
  const seen = useRef(new SeenQuestions());
  const pages = query.data?.pages;
  useEffect(() => {
    const ids = tab === "inbox" && focused ? seen.current.take(pages) : [];
    if (ids.length === 0) return;
    const { account, client } = boxAs();
    client
      .markQuestionsRead({ questionIds: ids })
      .then((response) => {
        if (stillActive(account)) rememberCounts(queryClient, response.counts);
      })
      .catch(() => {});
  }, [tab, focused, pages, queryClient]);

  const tabs = inboxTabs(tab, counts);
  return (
    <View testID="ask-inbox" className="flex-1 bg-bg">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="ask-inbox-tab"
          value={tab}
          onChange={setTab}
          items={tabs.map(({ value, badge }) => ({
            value,
            label: t(`inbox.tabs.${value}`),
            badge,
          }))}
        />
      </View>
      <TabPages values={tabs.map(({ value }) => value)} value={tab} onChange={setTab}>
        {(page) => <Folder tab={page} />}
      </TabPages>
    </View>
  );
}

/** One folder of the inbox, scrolling by itself. */
function Folder({ tab }: { tab: InboxTab }) {
  const { t } = useTranslation("ask");
  const shareBox = useShareBox();
  const query = useInbox(INBOX[tab].folder);
  const questions = query.data?.pages.flatMap((page) => page.questions) ?? [];
  return (
    <ScrollView
      contentContainerClassName="gap-3 px-4 pt-2 pb-12"
      refreshControl={<PullRefreshControl refresh={() => query.refetch()} />}
    >
      {notRead(query) ? (
        <NotRead query={query} />
      ) : questions.length === 0 ? (
        tab === "inbox" ? (
          <Nothing of="questions" runs={{ askBox: shareBox.open }} />
        ) : (
          <EmptyState
            emoji={INBOX[tab].emoji}
            title={t(`inbox.empty.${tab}`)}
            body={t(`inbox.empty.${tab}Body`)}
          />
        )
      ) : (
        <>
          {(tab === "inbox" || tab === "archived") && (
            <Text className="text-center text-xs font-bold text-ink-faint">
              {tab === "inbox" ? t("inbox.swipeHint") : t("inbox.swipeHintArchived")}
            </Text>
          )}
          {questions.map((question) =>
            tab === "answered" ? (
              <AnsweredRow key={question.id} question={question} />
            ) : (
              <QuestionRow key={question.id} question={question} />
            ),
          )}
          <LoadMore button query={query} />
        </>
      )}
      {shareBox.sheet}
    </ScrollView>
  );
}

/** A question waiting for an answer (or set aside, or held by the filter). */
function QuestionRow({ question }: { question: ask.Question }) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const actions = useQuestionActions(question);
  const unread = !question.read && question.folder === ask.QuestionFolder.INBOX;
  const archived = question.folder === ask.QuestionFolder.ARCHIVED;
  return (
    <SwipeableRow
      testID="ask-swipe-row"
      left={{
        key: "answer",
        label: t("inbox.actions.answer"),
        icon: <PenLine size={20} color="white" />,
        onPress: actions.answer,
      }}
      right={
        question.folder === ask.QuestionFolder.FILTERED
          ? undefined
          : {
              key: "archive",
              label: archived ? t("inbox.actions.unarchive") : t("inbox.actions.archive"),
              icon: archived ? (
                <ArchiveRestore size={20} color="white" />
              ) : (
                <Archive size={20} color="white" />
              ),
              tone: "ink",
              onPress: actions.toggleArchive,
            }
      }
    >
      {/* The row cuts off what reaches past it: room for the card's shadow. */}
      <View className="pb-1">
        <Card testID="ask-question-row" className="gap-2 px-4 pt-3.5 pb-3">
          <View className="flex-row items-center gap-2">
            <Sender anonymous={question.anonymous} user={question.asker} />
            {unread && (
              <View testID="ask-unread" className="rounded-full bg-pink px-2 py-0.5">
                <Text className="text-[11px] font-black text-white">{t("inbox.unread")}</Text>
              </View>
            )}
            <View className="flex-1" />
            <Age at={question.createdAt} />
          </View>
          <Text className="text-lg leading-6 font-black text-ink">{question.text}</Text>
          <Picture image={question.image} />
          <View className="mt-1 flex-row items-center gap-2">
            <Button
              testID="ask-answer"
              size="sm"
              icon={<PenLine size={16} color={colors["on-brand"]} />}
              onPress={actions.answer}
            >
              {t("inbox.actions.answer")}
            </Button>
            <View className="flex-1" />
            <IconButton
              testID="ask-question-menu"
              label={t("inbox.actions.more")}
              icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
              onPress={actions.openMenu}
            />
          </View>
          {actions.sheets}
        </Card>
      </View>
    </SwipeableRow>
  );
}

/** An answered question, as it looks on the Q&A page, with the owner's menu. */
function AnsweredRow({ question }: { question: ask.Question }) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const actions = useQuestionActions(question);
  return (
    <>
      <QaCard
        question={question}
        extra={
          <IconButton
            testID="ask-question-menu"
            label={t("inbox.actions.more")}
            icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
            onPress={actions.openMenu}
          />
        }
      />
      {actions.sheets}
    </>
  );
}
