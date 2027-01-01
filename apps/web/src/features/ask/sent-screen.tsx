import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ask, toMillis } from "@tokuly/api";
import { askKeys } from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { boxClient, useAskedQuestions } from "./api";
import { Picture, toastError } from "./parts";

/** The asker's side: every question they sent, waiting or answered. */
export function SentScreen() {
  const { t } = useTranslation("ask");
  const query = useAskedQuestions();
  const questions = query.data?.pages.flatMap((page) => page.questions) ?? [];

  return (
    <Page title={t("sent.title")} back="/ask">
      {notRead(query) ? (
        <NotRead
          query={query}
          loading={
            <div className="flex flex-col gap-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          }
        />
      ) : questions.length === 0 ? (
        <Nothing of="questionsSent" />
      ) : (
        <div className="flex flex-col gap-3">
          {questions.map((question) => (
            <SentRow key={question.id} question={question} />
          ))}
          <LoadMore query={query} />
        </div>
      )}
    </Page>
  );
}

function SentRow({ question }: { question: ask.Question }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("ask");
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const answered = question.sentState === ask.SentState.ANSWERED;
  const owner = question.owner;

  const withdraw = useMutation({
    mutationFn: () => boxClient().withdrawQuestion({ questionId: question.id }),
    onSuccess: () => {
      say(ASK_ANSWERS, "sent.withdrawn");
    },
    onError: toastError,
    // Also after a failure: "already answered" means the list is out of date.
    onSettled: () => queryClient.invalidateQueries({ queryKey: askKeys.asked }),
  });

  const signed = !question.anonymous && (
    <span className="text-xs font-bold whitespace-nowrap text-ink-soft">🙋 {t("sent.signed")}</span>
  );
  return (
    <article className="sticker rounded-card bg-surface px-4 pt-3.5 pb-3" data-testid="sent-row">
      <div className="flex items-center gap-2">
        {owner && (
          <Link
            to="/ask/u/$handle"
            params={{ handle: owner.handle }}
            className="inline-flex min-w-0 items-center gap-1.5 text-sm font-black"
          >
            <Avatar user={owner} size="xs" />
            <span className="truncate">{t("sent.to", { name: nameOf({ user: owner }) })}</span>
          </Link>
        )}
        <span className="flex-1" />
        <time className="shrink-0 text-xs font-bold text-ink-faint">
          {compactAge(i18n, toMillis(question.createdAt))}
        </time>
      </div>
      <p className="mt-2 leading-snug font-black break-words whitespace-pre-wrap">
        {question.text}
      </p>
      {question.image && <Picture image={question.image} mine className="mt-2 max-w-40" />}
      {/* That it was signed stands beside its state: over the question it cut the name. */}
      <div className="mt-3 flex items-center gap-2">
        {answered ? (
          <>
            <Link
              to="/ask/q/$questionId"
              params={{ questionId: question.id }}
              className="pressable sticker-sm inline-flex h-9 items-center gap-1 rounded-full bg-lime pr-2 pl-4 text-sm font-black text-[#17122b]"
              data-testid="sent-state"
            >
              🎉 {t("sent.answered")}
              <ChevronRight className="size-4" />
            </Link>
            {signed}
          </>
        ) : (
          <>
            <span
              className="inline-flex h-9 items-center rounded-full bg-surface-2 px-4 text-sm font-bold text-ink-soft"
              data-testid="sent-state"
            >
              ⏳ {t("sent.waiting")}
            </span>
            {signed}
            <span className="flex-1" />
            <Button
              size="sm"
              variant="ghost"
              className="text-ink-soft"
              onClick={() => setConfirming(true)}
            >
              {t("sent.withdraw")}
            </Button>
          </>
        )}
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("sent.confirmWithdraw.title")}
        description={t("sent.confirmWithdraw.body")}
        confirmLabel={t("sent.confirmWithdraw.confirm")}
        danger
        send={() => withdraw.mutateAsync()}
      />
    </article>
  );
}
