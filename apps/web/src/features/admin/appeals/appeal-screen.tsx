import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { admin } from "@tokuly/api";
import { contentReturnKey } from "@tokuly/core/decisions";
import { Hand } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Fact, Facts } from "#/components/ui/facts";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { appealClient } from "../api";
import { formatDateTime } from "../format";
import { ActionChip, SubjectTypeChip } from "../moderation/parts";
import { ConsolePage, Section } from "../ui/console-page";
import { UserCell } from "../ui/user";
import { type Answer, AnswerPanel } from "./answer-panel";
import { AppealChip } from "./parts";

const BLOCKS: Partial<Record<admin.AppealBlock, string>> = {
  [admin.AppealBlock.CONFLICT_OF_INTEREST]: "appeals.blocked.conflict",
  [admin.AppealBlock.OTHER_MODERATOR_REQUIRED]: "appeals.blocked.ownDecision",
  [admin.AppealBlock.TARGET_IS_STAFF]: "appeals.blocked.staff",
};

/** `/admin/appeals/:appealId`: the decision, what the person says about it, and the answer. */
export function AppealScreen({ appealId, answered }: { appealId: string; answered: boolean }) {
  const { t, i18n } = useTranslation("admin");
  const queryClient = useQueryClient();
  const key = ["admin", "appeal", appealId];
  const detail = useQuery({
    queryKey: key,
    queryFn: async () => (await appealClient().getAppeal({ appealId })).appeal!,
  });
  const applied = (appeal: admin.Appeal | undefined) => {
    if (appeal) queryClient.setQueryData(key, appeal);
    return queryClient.invalidateQueries({ queryKey: ["admin"] });
  };
  const onError = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "admin" }));
    // Somebody else may have answered or taken it: show how it stands.
    void detail.refetch();
  };
  const take = useMutation({
    mutationFn: () => appealClient().takeAppeal({ appealId }),
    onSuccess: (response) => {
      toast.success(t("appeals.toast.taken"));
      return applied(response.appeal);
    },
    onError,
  });
  const answer = useMutation({
    mutationFn: (value: Answer) =>
      appealClient().answerAppeal({
        appealId,
        ...value,
        suspensionSeconds: BigInt(value.suspensionSeconds),
      }),
    onSuccess: (response) => {
      toast.success(t("appeals.toast.answered"));
      return applied(response.appeal);
    },
    onError,
  });
  const me = useMe();

  const page = {
    title: t("appeals.title"),
    back: "/admin/appeals",
    backSearch: answered ? { status: "answered" } : {},
  };
  const appeal = detail.data;
  if (!appeal?.action) {
    return (
      <ConsolePage {...page}>
        <NotRead
          query={detail}
          namespace="admin"
          loading={
            <div className="flex flex-col gap-4" aria-busy>
              <Skeleton className="h-40" />
              <Skeleton className="h-56" />
            </div>
          }
        />
      </ConsolePage>
    );
  }
  const { action } = appeal;
  const isOpen = appeal.state !== admin.AppealState.ANSWERED;
  const block = BLOCKS[appeal.block];
  const mine = appeal.takenBy?.id !== undefined && appeal.takenBy.id === me?.user?.id;

  return (
    <ConsolePage {...page} actions={<AppealChip state={appeal.state} outcome={appeal.outcome} />}>
      <div className="@container">
        <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <Section title={t("appeals.theirWords")}>
              <div className="flex flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <UserCell
                    user={appeal.appellant}
                    fallback={action.targetWithheld ? t("moderation.targetWithheld") : undefined}
                  />
                  <span className="text-xs text-ink-soft">
                    {formatDateTime(i18n.language, appeal.createdAt)}
                  </span>
                </div>
                <p data-testid="appeal-text" className="whitespace-pre-wrap break-words">
                  {appeal.text || (
                    <span className="text-sm text-ink-soft">{t("appeals.textHidden")}</span>
                  )}
                </p>
              </div>
            </Section>
            <DecisionCard appeal={appeal} action={action} />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {isOpen && (
              <Section title={t("appeals.takenBy")}>
                <div className="flex flex-col items-start gap-3 p-4 text-sm">
                  <div className="flex min-h-9 items-center">
                    <UserCell user={appeal.takenBy} fallback={t("appeals.nobody")} />
                  </div>
                  <p className="text-xs text-ink-faint">{t("appeals.takeHint")}</p>
                  {/* Its room stays once it is pressed: the form under it is what is pressed next. */}
                  {!block && (
                    <div className="min-h-9">
                      {!mine && (
                        <Button
                          size="sm"
                          variant="lime"
                          icon={<Hand className="size-4" />}
                          loading={take.isPending}
                          onClick={() => take.mutate()}
                        >
                          {t("appeals.take")}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </Section>
            )}
            {!isOpen ? (
              <AnswerCard appeal={appeal} />
            ) : block ? (
              <Section title={t("appeals.answer.title")}>
                <p data-testid="appeal-blocked" className="p-4 text-sm text-ink-soft">
                  {t(block)}
                </p>
              </Section>
            ) : (
              <AnswerPanel appeal={appeal} action={action} onAnswer={answer.mutateAsync} />
            )}
          </div>
        </div>
      </div>
    </ConsolePage>
  );
}

function DecisionCard({
  appeal,
  action,
}: {
  appeal: admin.Appeal;
  action: admin.ModerationAction;
}) {
  const { t, i18n } = useTranslation("admin");
  return (
    <Section title={t("appeals.decision")}>
      <Facts className="px-4 py-1">
        <Fact label={t("moderation.log.columns.action")}>
          <ActionChip kind={action.kind} />
        </Fact>
        {action.subject && (
          <Fact label={t("moderation.log.columns.subject")}>
            <span className="flex flex-wrap items-center gap-2">
              <SubjectTypeChip type={action.subject.type} />
              <span className="min-w-0 break-words">
                {action.subjectTitle || t("moderation.untitled")}
              </span>
            </span>
          </Fact>
        )}
        {action.reason && (
          <Fact stack label={t("common.reasonShort")}>
            <span className="whitespace-pre-wrap">{action.reason}</span>
          </Fact>
        )}
        {action.note && (
          <Fact stack label={t("common.note")}>
            <span className="whitespace-pre-wrap">{action.note}</span>
          </Fact>
        )}
        <Fact label={t("appeals.columns.decidedBy")}>
          <UserCell user={action.moderator} fallback={t("common.system")} />
        </Fact>
        <Fact label={t("moderation.log.columns.time")}>
          {formatDateTime(i18n.language, action.createdAt)}
        </Fact>
        {action.expiresAt && (
          <Fact label={t("users.suspension.ends")}>
            {formatDateTime(i18n.language, action.expiresAt)}
          </Fact>
        )}
        {action.caseId && !appeal.block && (
          <Fact label={t("moderation.log.columns.case")}>
            <Link
              to="/admin/moderation/$caseId"
              params={{ caseId: action.caseId }}
              className="font-bold text-brand hover:underline"
            >
              {t("moderation.log.viewCase")}
            </Link>
          </Fact>
        )}
      </Facts>
    </Section>
  );
}

function AnswerCard({ appeal }: { appeal: admin.Appeal }) {
  const { t, i18n } = useTranslation("admin");
  const { replacement } = appeal;
  const content = contentReturnKey(appeal);
  return (
    <Section title={t("appeals.answer.done")}>
      <Facts className="px-4 py-1">
        <Fact label={t("moderation.resolution.outcome")}>
          <AppealChip state={appeal.state} outcome={appeal.outcome} />
        </Fact>
        {replacement && (
          <Fact label={t("appeals.answer.changedTo")}>
            <span className="flex flex-wrap items-center gap-2">
              <ActionChip kind={replacement.kind} />
              {replacement.expiresAt &&
                t("moderation.log.until", {
                  time: formatDateTime(i18n.language, replacement.expiresAt),
                })}
            </span>
          </Fact>
        )}
        {content && (
          <Fact label={t("appeals.answer.content")}>
            {t(`appeals.answer.contentNow.${content}`)}
          </Fact>
        )}
        {appeal.answer && (
          <Fact stack label={t("appeals.answer.words")}>
            <span className="whitespace-pre-wrap">{appeal.answer}</span>
          </Fact>
        )}
        {appeal.note && (
          <Fact stack label={t("common.note")}>
            <span className="whitespace-pre-wrap">{appeal.note}</span>
          </Fact>
        )}
        <Fact label={t("moderation.resolution.by")}>
          <UserCell user={appeal.answeredBy} fallback={t("common.system")} />
        </Fact>
        <Fact label={t("appeals.answer.at")}>
          {formatDateTime(i18n.language, appeal.answeredAt)}
        </Fact>
      </Facts>
    </Section>
  );
}
