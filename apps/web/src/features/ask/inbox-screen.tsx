import { useQueryClient } from "@tanstack/react-query";
import { ask, toMillis } from "@tokuly/api";
import { INBOX, type InboxTab, inboxTabs, rememberCounts, SeenQuestions } from "@tokuly/core/ask";
import { Archive, ArchiveRestore, MoreHorizontal, PenLine, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SwipeableRow } from "#/components/ui/swipeable-row";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { boxClient, useInbox, useInboxCounts, useSettings } from "./api";
import { Picture, Sender } from "./parts";
import { QaCard } from "./qa-card";
import { useQuestionActions } from "./question-actions";
import { BoxShareSheet } from "./share-sheet";

/** The owner's inbox: new, answered, archived and filtered questions. */
export function InboxScreen({
  tab,
  onTabChange,
}: {
  tab: InboxTab;
  onTabChange(tab: InboxTab): void;
}) {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const me = useMe();
  const settings = useSettings();
  const counts = useInboxCounts().data;
  const query = useInbox(INBOX[tab].folder);
  const [sharing, setSharing] = useState(false);
  const questions = query.data?.pages.flatMap((page) => page.questions) ?? [];

  // The badge clears, the marks stay for this visit.
  const seen = useRef(new SeenQuestions());
  const pages = query.data?.pages;
  useEffect(() => {
    const ids = tab === "inbox" ? seen.current.take(pages) : [];
    if (ids.length === 0) return;
    boxClient()
      .markQuestionsRead({ questionIds: ids })
      .then((response) => rememberCounts(queryClient, response.counts))
      .catch(() => {});
  }, [tab, pages, queryClient]);

  return (
    <Page
      title={t("inbox.title")}
      back="/ask"
      actions={
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={t("inbox.share")}
          onClick={() => setSharing(true)}
        >
          <Share2 className="size-5" />
        </Button>
      }
    >
      <Tabs
        value={tab}
        onChange={onTabChange}
        items={inboxTabs(tab, counts).map(({ value, badge }) => ({
          value,
          label: t(`inbox.tabs.${value}`),
          badge,
        }))}
      />

      <div className="mt-4 flex flex-col gap-3" data-testid="inbox-list">
        {notRead(query) ? (
          <NotRead
            query={query}
            loading={
              <>
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
              </>
            }
          />
        ) : questions.length === 0 ? (
          tab === "inbox" ? (
            <Nothing of="questions" runs={{ askBox: () => setSharing(true) }} />
          ) : (
            <EmptyState
              emoji={INBOX[tab].emoji}
              title={t(`inbox.empty.${tab}`)}
              body={t(`inbox.empty.${tab}Body`)}
            />
          )
        ) : (
          <>
            {tab !== "answered" && tab !== "filtered" && (
              <p className="text-center text-xs font-bold text-ink-faint md:hidden">
                {tab === "inbox" ? t("inbox.swipeHint") : t("inbox.swipeHintArchived")}
              </p>
            )}
            {questions.map((question) =>
              tab === "answered" ? (
                <AnsweredRow key={question.id} question={question} />
              ) : (
                <QuestionRow key={question.id} question={question} />
              ),
            )}
            <LoadMore query={query} />
          </>
        )}
      </div>

      {sharing && me?.user && (
        <BoxShareSheet
          open
          onOpenChange={setSharing}
          handle={me.user.handle}
          prompt={settings.data?.boxPrompt ?? ""}
        />
      )}
    </Page>
  );
}

/** A question waiting for an answer (or set aside, or held by the filter). */
function QuestionRow({ question }: { question: ask.Question }) {
  const { t, i18n } = useTranslation("ask");
  const actions = useQuestionActions(question);
  const archived = question.folder === ask.QuestionFolder.ARCHIVED;
  const filtered = question.folder === ask.QuestionFolder.FILTERED;

  return (
    <>
      <SwipeableRow
        className="sticker rounded-card"
        data-testid="swipe-row"
        right={
          filtered
            ? undefined
            : {
                key: "archive",
                label: archived ? t("inbox.actions.unarchive") : t("inbox.actions.archive"),
                icon: archived ? (
                  <ArchiveRestore className="size-5" />
                ) : (
                  <Archive className="size-5" />
                ),
                tone: "ink",
                onPress: actions.toggleArchive,
              }
        }
        left={{
          key: "answer",
          label: t("inbox.actions.answer"),
          icon: <PenLine className="size-5" />,
          onPress: actions.answer,
        }}
      >
        <article className="bg-surface px-4 pt-3.5 pb-3" data-testid="question-row">
          <div className="flex items-center gap-2">
            <Sender anonymous={question.anonymous} user={question.asker} />
            {!question.read && question.folder === ask.QuestionFolder.INBOX && (
              <span
                className="rounded-full bg-pink px-2 py-0.5 text-[11px] font-black text-white"
                data-testid="unread"
              >
                {t("inbox.unread")}
              </span>
            )}
            <span className="flex-1" />
            <time className="text-xs font-bold text-ink-faint">
              {compactAge(i18n, toMillis(question.createdAt))}
            </time>
          </div>
          <p className="mt-2 text-lg leading-snug font-black break-words whitespace-pre-wrap">
            {question.text}
          </p>
          {question.image && <Picture image={question.image} className="mt-2 max-w-xs" />}
          <div className="mt-3 flex items-center gap-2">
            <Button size="sm" icon={<PenLine className="size-4" />} onClick={actions.answer}>
              {t("inbox.actions.answer")}
            </Button>
            <span className="flex-1" />
            <Menu
              title={question.text}
              trigger={
                <Button size="icon-sm" variant="ghost" aria-label={t("inbox.actions.more")}>
                  <MoreHorizontal className="size-5" />
                </Button>
              }
              actions={actions.menu}
            />
          </div>
        </article>
      </SwipeableRow>
      {actions.dialogs}
    </>
  );
}

/** An answered question, as it looks on the Q&A page, with the owner's menu. */
function AnsweredRow({ question }: { question: ask.Question }) {
  const { t } = useTranslation("ask");
  const actions = useQuestionActions(question);
  return (
    <>
      <QaCard
        question={question}
        extra={
          <Menu
            title={question.text}
            trigger={
              <Button size="icon-sm" variant="ghost" aria-label={t("inbox.actions.more")}>
                <MoreHorizontal className="size-5" />
              </Button>
            }
            actions={actions.menu}
          />
        }
      />
      {actions.dialogs}
    </>
  );
}
