import { Link, useNavigate } from "@tanstack/react-router";
import { ask, common, create, isNotFound } from "@tokuly/api";
import { hasEngagement, questionSubject } from "@tokuly/core/ask";
import { MoreHorizontal, PenLine } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { Menu } from "#/components/ui/menu";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { CommentThread } from "#/features/comments";
import { ReportButton } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useQuestion } from "./api";
import { QaCard } from "./qa-card";
import { useQuestionActions } from "./question-actions";

/** One question with its answer and the comments on it: where notifications, search and shared links lead. */
export function QuestionScreen({
  questionId,
  focusCommentId,
}: {
  questionId: string;
  focusCommentId?: string;
}) {
  const { t } = useTranslation("ask");
  const { data: question, isPending, error, refetch } = useQuestion(questionId);

  if (isPending) {
    return (
      <Page title={t("question.title")} back="/ask">
        <Skeleton className="h-48" />
      </Page>
    );
  }
  if (!question) {
    return (
      <Page title={t("question.title")} back="/ask">
        {error && !isNotFound(error) ? (
          <LoadFailed error={error} retry={() => void refetch()} namespace="ask" />
        ) : (
          <EmptyState emoji="🫥" title={t("question.notFound")} body={t("question.notFoundBody")} />
        )}
      </Page>
    );
  }
  return <QuestionView question={question} focusCommentId={focusCommentId} />;
}

function QuestionView({
  question,
  focusCommentId,
}: {
  question: ask.Question;
  focusCommentId?: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("ask");
  const me = useMe();
  const navigate = useNavigate();
  const owner = question.owner;
  const isOwner = Boolean(owner && owner.id === me?.user?.id);
  const actions = useQuestionActions(question, {
    onDeleted: () => void navigate({ to: "/ask/inbox", replace: true }),
  });
  const answer = question.answer;

  return (
    <Page
      title={t("question.title")}
      back={isOwner ? "/ask/inbox" : question.sentByMe ? "/ask/sent" : "/ask"}
    >
      {question.sentByMe && (
        <p
          className="mb-3 inline-flex rounded-full bg-lime px-3 py-1 text-sm font-black text-[#17122b] sticker-sm"
          data-testid="sent-by-me"
        >
          💌 {t("question.yours")}
        </p>
      )}
      <QaCard
        question={question}
        link={false}
        extra={
          isOwner ? (
            <Menu
              title={question.text}
              trigger={
                <Button size="icon-sm" variant="ghost" aria-label={t("inbox.actions.more")}>
                  <MoreHorizontal className="size-5" />
                </Button>
              }
              actions={actions.menu}
            />
          ) : undefined
        }
      />

      {!answer &&
        (isOwner ? (
          <div className="mt-4 flex items-center gap-2">
            <Button icon={<PenLine className="size-4" />} onClick={actions.answer}>
              {t("inbox.actions.answer")}
            </Button>
            <Menu
              title={question.text}
              trigger={
                <Button size="icon" variant="ghost" aria-label={t("inbox.actions.more")}>
                  <MoreHorizontal className="size-5" />
                </Button>
              }
              actions={actions.menu}
            />
          </div>
        ) : (
          <EmptyState emoji="⏳" title={t("question.waiting")} body={t("question.waitingBody")} />
        ))}
      {answer?.audience === ask.AnswerAudience.PRIVATE && question.sentByMe && owner && (
        <p className="mt-3 rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
          🔒 {t("question.privateNote", { name: nameOf({ user: owner }) })}
        </p>
      )}

      {!isOwner && owner && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link
            to="/ask/u/$handle"
            params={{ handle: owner.handle }}
            className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 font-bold"
          >
            💌 {t("question.askToo", { name: nameOf({ user: owner }) })}
          </Link>
          {answer && <ReportButton subject={questionSubject(question.id)} label={question.text} />}
        </div>
      )}

      {hasEngagement(question) && (
        <section className="mt-6">
          <CommentThread
            subject={questionSubject(question.id)}
            subjectAuthor={owner ? create(common.AuthorSchema, { user: owner }) : undefined}
            focusCommentId={focusCommentId}
          />
        </section>
      )}
      {isOwner && actions.dialogs}
    </Page>
  );
}
