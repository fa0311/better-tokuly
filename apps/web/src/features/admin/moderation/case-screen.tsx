import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { admin, common, toMillis } from "@tokuly/api";
import { STAFF_NOTE_MAX, staffNoteRule } from "@tokuly/core/admin/rules";
import { isDeletedAccount } from "@tokuly/core/engagement";
import { ExternalLink, Hand, RotateCcw, ShieldAlert, UserMinus, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Fact, Facts } from "#/components/ui/facts";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { SuspendedAddressesDialog } from "../access-blocks/suspended-addresses-dialog";
import { moderationClient } from "../api";
import { formatDateTime } from "../format";
import { categoryKey } from "../labels";
import { ActionDialog } from "../ui/action-dialog";
import { ConsolePage, Section } from "../ui/console-page";
import { CopyableId } from "../ui/copy";
import { useIsExtraWide } from "../ui/hooks";
import { ToneChip } from "../ui/tone";
import { UserCell } from "../ui/user";
import { UserPicker } from "../ui/user-picker";
import { ActionList } from "./action-list";
import { BirthdateRecord } from "./birthdate-record";
import { Opened } from "./opened";
import {
  CaseStateChip,
  CategoryChips,
  ModerationRecord,
  SubjectTypeChip,
  useCaseTitle,
} from "./parts";
import { useCaseQueue } from "./queue";
import type { QueueSearch } from "./queue-search";
import { ReportedProfile } from "./reported-profile";
import { type Resolution, ResolvePanel } from "./resolve-panel";
import { ScreeningChips, Uploads } from "./uploads";

/** `/admin/moderation/:caseId`: one case; on wide screens the queue stays beside it. */
export function CaseScreen({ caseId, search }: { caseId: string; search: QueueSearch }) {
  const showRail = useIsExtraWide();
  return (
    <div className="flex h-full">
      {showRail && <QueueRail search={search} currentId={caseId} />}
      <div className="min-w-0 flex-1">
        <CaseDetail key={caseId} caseId={caseId} search={search} />
      </div>
    </div>
  );
}

/** The queue as a narrow list, to move from case to case without going back. */
function QueueRail({ search, currentId }: { search: QueueSearch; currentId: string }) {
  const { t, i18n } = useTranslation("admin");
  const queue = useCaseQueue(search);
  const caseTitle = useCaseTitle();
  const cases = queue.data?.pages.flatMap((page) => page.cases) ?? [];
  return (
    <aside
      aria-label={t("moderation.rail.label")}
      className="flex w-72 shrink-0 flex-col border-r-2 border-line bg-surface"
    >
      <p className="flex h-14 shrink-0 items-center border-b-2 border-line px-4 text-sm font-black">
        {t(search.status === "resolved" ? "moderation.rail.resolved" : "moderation.rail.open")}
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {notRead(queue) ? (
          <NotRead
            compact
            query={queue}
            namespace="admin"
            loading={
              <div className="flex flex-col gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            }
          />
        ) : cases.length === 0 ? (
          <p className="px-2 py-4 text-sm text-ink-faint">{t("moderation.rail.empty")}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {cases.map((item) => (
              <li key={item.id}>
                <Link
                  to="/admin/moderation/$caseId"
                  params={{ caseId: item.id }}
                  search={search}
                  aria-current={item.id === currentId ? "page" : undefined}
                  className={cn(
                    "block rounded-xl px-3 py-2 text-sm",
                    item.id === currentId ? "bg-brand-soft" : "hover:bg-surface-2",
                  )}
                >
                  <span className="line-clamp-1 font-bold">{caseTitle(item)}</span>
                  <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-soft">
                    <span>{t("moderation.reportCount", { count: item.reportCount })}</span>
                    <span>{compactAge(i18n, toMillis(item.lastReportedAt))}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <LoadMore query={queue} />
      </div>
    </aside>
  );
}

function CaseDetail({ caseId, search }: { caseId: string; search: QueueSearch }) {
  const { t } = useTranslation("admin");
  const queryClient = useQueryClient();
  const caseTitle = useCaseTitle();
  const key = ["admin", "case", caseId];
  const detail = useQuery({ queryKey: key, queryFn: () => moderationClient().getCase({ caseId }) });

  /** Shows the server's new version of the case at once, then re-reads everything that lists it. */
  const applied = (moderationCase: admin.ModerationCase | undefined) => {
    if (moderationCase)
      queryClient.setQueryData<admin.GetCaseResponse>(key, (previous) =>
        previous ? { ...previous, moderationCase } : previous,
      );
    return queryClient.invalidateQueries({ queryKey: ["admin"] });
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "admin" }));

  /** Whose addresses to offer to block: the owner just suspended here, unless the case hides them. */
  const [suspended, setSuspended] = useState<common.UserSummary>();
  const [offering, setOffering] = useState(false);
  const resolve = useMutation({
    mutationFn: (resolution: Resolution) =>
      moderationClient().resolveCase({
        caseId,
        ...resolution,
        suspensionSeconds: BigInt(resolution.suspensionSeconds),
      }),
    onSuccess: async (response, resolution) => {
      toast.success(t("moderation.toast.resolved"));
      // The question goes with the panel it was asked from; what is asked next comes after it.
      await applied(response.moderationCase);
      const owner = response.moderationCase?.subjectOwner;
      const lockedOut =
        resolution.action === admin.ModerationActionKind.SUSPEND ||
        resolution.action === admin.ModerationActionKind.BAN;
      if (lockedOut && owner && !owner.bot) {
        setSuspended(owner);
        setOffering(true);
      }
    },
    onError,
  });

  const back = t("moderation.title");
  const moderationCase = detail.data?.moderationCase;
  if (!detail.data || !moderationCase) {
    return (
      <ConsolePage title={back} back="/admin/moderation" backSearch={search}>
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
  const isOpen = moderationCase.status === admin.CaseStatus.OPEN;

  return (
    <ConsolePage
      title={caseTitle(moderationCase)}
      back="/admin/moderation"
      backSearch={search}
      actions={<CaseStateChip moderationCase={moderationCase} />}
    >
      <div className="@container">
        <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex min-w-0 flex-col gap-4">
            {moderationCase.conflictOfInterest && <ConflictNotice own={moderationCase.aboutYou} />}
            <SubjectCard moderationCase={moderationCase} ownerRecord={detail.data.ownerRecord} />
            {detail.data.chatInstructions && (
              <ChatInstructions instructions={detail.data.chatInstructions} />
            )}
            <Uploads caseId={moderationCase.id} uploads={detail.data.uploads} isOpen={isOpen} />
            {/* A reported account's whole プロフ帳: open cases, not one about the viewer. */}
            {isOpen &&
              !moderationCase.conflictOfInterest &&
              moderationCase.subject?.type === common.SubjectType.USER && (
                <ReportedProfile moderationCase={moderationCase} />
              )}
            {isOpen &&
              !moderationCase.conflictOfInterest &&
              (moderationCase.subject?.type === common.SubjectType.USER ||
                moderationCase.subject?.type === common.SubjectType.BIRTHDATE_REQUEST) && (
                <BirthdateRecord caseId={moderationCase.id} />
              )}
            {/* Who reported it, and what staff noted, is for whoever handles the case. */}
            {!moderationCase.conflictOfInterest && (
              <>
                {(moderationCase.reportCount > 0 || !moderationCase.automatic) && (
                  <Reports
                    caseId={caseId}
                    total={moderationCase.reportCount}
                    latest={detail.data.reports}
                  />
                )}
                <Notes
                  caseId={caseId}
                  notes={detail.data.notes}
                  onAdded={() => queryClient.invalidateQueries({ queryKey: key })}
                />
              </>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {/* A case about the viewer is not theirs to take (the server refuses). */}
            {!moderationCase.aboutYou && (
              <Assignment moderationCase={moderationCase} onChanged={applied} />
            )}
            {isOpen && moderationCase.conflictOfInterest ? (
              // Involved in the post: the server refuses every resolution, so none is offered.
              <Section title={t("moderation.resolve.title")}>
                <p className="p-4 text-sm text-ink-soft" data-testid="resolve-conflict">
                  {t(
                    moderationCase.aboutYou
                      ? "moderation.conflict.ownCannotResolve"
                      : "moderation.conflict.cannotResolve",
                  )}
                </p>
              </Section>
            ) : isOpen ? (
              <ResolvePanel moderationCase={moderationCase} onResolve={resolve.mutateAsync} />
            ) : (
              <ResolutionCard moderationCase={moderationCase} onChanged={applied} />
            )}
            <Section title={t("moderation.history.title")}>
              <ActionList
                actions={detail.data.actions}
                showTarget
                empty={t("moderation.history.empty")}
              />
            </Section>
          </div>
        </div>
      </div>
      {suspended && (
        <SuspendedAddressesDialog
          userId={suspended.id}
          handle={suspended.handle}
          open={offering}
          onOpenChange={setOffering}
        />
      )}
    </ConsolePage>
  );
}

/**
 * Shown to a moderator who may not handle the case: it is about them or their own content (`own`), or
 * they are involved in an anonymous post whose author stays hidden from them.
 */
function ConflictNotice({ own }: { own: boolean }) {
  const { t } = useTranslation("admin");
  return (
    <div
      role="note"
      data-testid="case-conflict"
      className="flex gap-3 rounded-2xl border-2 border-ink bg-sun p-4 text-[#17122b]"
    >
      <ShieldAlert className="mt-0.5 size-5 shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-black">{t("moderation.conflict.title")}</p>
        <p className="text-sm">
          {t(own ? "moderation.conflict.ownBody" : "moderation.conflict.body")}
        </p>
      </div>
    </div>
  );
}

/** What the members of the reported message's chat asked of Tokuly Bot there: its answer may come of it. */
function ChatInstructions({ instructions }: { instructions: admin.CaseChatInstructions }) {
  const { t, i18n } = useTranslation("admin");
  return (
    <Section title={t("moderation.chatInstructions.title")}>
      <div className="flex flex-col gap-2 p-4" data-testid="chat-instructions">
        <p className="text-xs text-ink-soft">{t("moderation.chatInstructions.hint")}</p>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          {instructions.text}
        </p>
      </div>
      <Facts className="px-4 py-1 border-t-2 border-line">
        <Fact label={t("moderation.chatInstructions.changedBy")}>
          <UserCell
            user={instructions.changedBy}
            fallback={t("moderation.chatInstructions.gone")}
          />
        </Fact>
        <Fact label={t("moderation.chatInstructions.changedAt")}>
          {formatDateTime(i18n.language, instructions.changedAt)}
        </Fact>
      </Facts>
    </Section>
  );
}

function SubjectCard({
  moderationCase,
  ownerRecord,
}: {
  moderationCase: admin.ModerationCase;
  ownerRecord?: admin.UserModerationSummary;
}) {
  const { t, i18n } = useTranslation("admin");
  const caseTitle = useCaseTitle();
  return (
    <Section label={t("moderation.columns.subject")}>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <SubjectTypeChip type={moderationCase.subject?.type} />
          <ScreeningChips moderationCase={moderationCase} />
          <CategoryChips categories={moderationCase.categories} />
          <span className="text-xs font-bold text-ink-soft">
            {t("moderation.reportCount", { count: moderationCase.reportCount })}
          </span>
        </div>
        <p className="break-words text-xl leading-snug font-black">{caseTitle(moderationCase)}</p>
        {moderationCase.reportedContent && (
          <figure
            data-testid="reported-content"
            className="flex flex-col gap-1 rounded-xl border-2 border-line bg-surface-2 p-3"
          >
            <figcaption className="text-xs font-bold text-ink-soft">
              {t("moderation.case.reportedContent")}
            </figcaption>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {moderationCase.reportedContent}
            </p>
          </figure>
        )}
        {moderationCase.subjectPath && (
          <a
            href={moderationCase.subjectPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex max-w-full items-center gap-1.5 self-start text-sm font-bold whitespace-nowrap text-brand hover:underline"
          >
            <ExternalLink className="size-4 shrink-0" />
            {t("moderation.case.openInApp")}
            <span className="min-w-0 truncate font-mono text-xs font-normal text-ink-soft">
              {moderationCase.subjectPath}
            </span>
          </a>
        )}
        {moderationCase.originalUrl && (
          <p className="text-sm text-ink-soft">
            {t("moderation.case.original")}{" "}
            <a
              data-testid="case-original"
              href={moderationCase.originalUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-mono text-xs break-all text-brand hover:underline"
            >
              {moderationCase.originalUrl}
            </a>
          </p>
        )}
      </div>
      <Facts className="px-4 py-1 border-t-2 border-line">
        <Fact label={t("moderation.case.subjectId")}>
          {moderationCase.subject?.id ? (
            <CopyableId value={moderationCase.subject.id} />
          ) : isDeletedAccount(moderationCase.subject) ? (
            t("common.deletedUser")
          ) : (
            "—"
          )}
        </Fact>
        <Fact label={t("moderation.columns.owner")}>
          {moderationCase.ownerWithheld ? (
            <span data-testid="owner-withheld" className="text-ink-soft">
              {t(
                moderationCase.conflictOfInterest
                  ? "moderation.conflict.ownerHidden"
                  : "moderation.ownerWithheld",
              )}
            </span>
          ) : (
            <UserCell user={moderationCase.subjectOwner} fallback={t("moderation.ownerGone")} />
          )}
        </Fact>
        {ownerRecord && (
          <Fact stack label={t("moderation.case.ownerRecord")}>
            <ModerationRecord record={ownerRecord} />
          </Fact>
        )}
        <Fact
          label={t(
            moderationCase.automatic ? "moderation.case.opened" : "moderation.case.firstReported",
          )}
        >
          {formatDateTime(i18n.language, moderationCase.createdAt)}
        </Fact>
        {moderationCase.reportCount > 0 && (
          <Fact label={t("moderation.columns.lastReported")}>
            {formatDateTime(i18n.language, moderationCase.lastReportedAt)}
          </Fact>
        )}
      </Facts>
    </Section>
  );
}

function Assignment({
  moderationCase,
  onChanged,
}: {
  moderationCase: admin.ModerationCase;
  onChanged(moderationCase: admin.ModerationCase | undefined): unknown;
}) {
  const { t, i18n } = useTranslation("admin");
  const me = useMe();
  const [picking, setPicking] = useState(false);
  const assign = useMutation({
    mutationFn: (input: { assigneeId?: string; unassign?: boolean }) =>
      moderationClient().assignCase({ caseId: moderationCase.id, ...input }),
    onSuccess: (response, input) => {
      setPicking(false);
      toast.success(
        t(input.unassign ? "moderation.toast.unassigned" : "moderation.toast.assigned"),
      );
      return onChanged(response.moderationCase);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "admin" })),
  });
  const isOpen = moderationCase.status === admin.CaseStatus.OPEN;
  const mine = moderationCase.assignee?.id === me?.user?.id;

  return (
    <Section title={t("moderation.assignment.title")}>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex min-h-9 items-center gap-2 text-sm">
          <UserCell user={moderationCase.assignee} fallback={t("moderation.unassigned")} />
          {moderationCase.assignedAt && (
            <span className="text-xs text-ink-faint">
              {compactAge(i18n, toMillis(moderationCase.assignedAt))}
            </span>
          )}
        </div>
        {isOpen && (
          <div className="flex flex-wrap gap-2">
            {/* One button, which takes the case and gives it back: nothing changes places under the finger. */}
            <Button
              size="sm"
              variant={mine ? "secondary" : "lime"}
              icon={mine ? <UserMinus className="size-4" /> : <Hand className="size-4" />}
              labels={[t("moderation.assignment.takeIt"), t("moderation.assignment.clear")]}
              loading={assign.isPending && !picking}
              onClick={() => assign.mutate(mine ? { unassign: true } : {})}
            >
              {t(mine ? "moderation.assignment.clear" : "moderation.assignment.takeIt")}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={<UserPlus className="size-4" />}
              onClick={() => setPicking((value) => !value)}
            >
              {t("moderation.assignment.someone")}
            </Button>
            {moderationCase.assignee && !mine && (
              <Button
                size="sm"
                variant="ghost"
                icon={<UserMinus className="size-4" />}
                onClick={() => assign.mutate({ unassign: true })}
              >
                {t("moderation.assignment.clear")}
              </Button>
            )}
          </div>
        )}
        {isOpen && picking && (
          <UserPicker
            label={t("moderation.assignment.pick")}
            staffOnly
            autoFocus
            excludeIds={moderationCase.assignee ? [moderationCase.assignee.id] : undefined}
            onPick={(account) => assign.mutate({ assigneeId: account.user?.id })}
          />
        )}
      </div>
    </Section>
  );
}

/** How a closed case ended, with the way back into the queue. */
function ResolutionCard({
  moderationCase,
  onChanged,
}: {
  moderationCase: admin.ModerationCase;
  onChanged(moderationCase: admin.ModerationCase | undefined): unknown;
}) {
  const { t, i18n } = useTranslation("admin");
  const [reopening, setReopening] = useState(false);
  // A change of a birthdate holds no content, and once decided it is not opened again (the server refuses).
  const decided = moderationCase.subject?.type === common.SubjectType.BIRTHDATE_REQUEST;
  // Nor is a case about an account that is deleted: it ended with the account.
  const ended = isDeletedAccount(moderationCase.subject);
  const reopen = useMutation({
    mutationFn: (note: string) =>
      moderationClient().reopenCase({ caseId: moderationCase.id, note }),
    onSuccess: (response) => {
      setReopening(false);
      toast.success(t("moderation.toast.reopened"));
      return onChanged(response.moderationCase);
    },
  });
  return (
    <Section title={t("moderation.resolution.title")}>
      <Facts className="px-4 py-1">
        <Fact label={t("moderation.resolution.outcome")}>
          <CaseStateChip moderationCase={moderationCase} />
        </Fact>
        {!decided && (
          <Fact label={t("moderation.resolution.content")}>
            {t(
              moderationCase.contentRemoved
                ? "moderation.resolution.removed"
                : "moderation.resolution.kept",
            )}
          </Fact>
        )}
        {moderationCase.resolutionReason && (
          <Fact stack label={t("common.reasonShort")}>
            <span className="whitespace-pre-wrap">{moderationCase.resolutionReason}</span>
          </Fact>
        )}
        <Fact label={t("moderation.resolution.by")}>
          <UserCell user={moderationCase.resolvedBy} fallback={t("common.system")} />
        </Fact>
        <Fact label={t("moderation.resolution.at")}>
          {formatDateTime(i18n.language, moderationCase.resolvedAt)}
        </Fact>
      </Facts>
      {ended && (
        <p className="border-t-2 border-line p-4 text-xs text-ink-soft" data-testid="case-ended">
          {t("errors:CASE_ACCOUNT_DELETED")}
        </p>
      )}
      {!decided && !ended && (
        <div className="border-t-2 border-line p-4">
          <Button
            size="sm"
            variant="secondary"
            icon={<RotateCcw className="size-4" />}
            onClick={() => setReopening(true)}
          >
            {t("moderation.reopen.open")}
          </Button>
          <p className="mt-2 text-xs text-ink-faint">{t("moderation.reopen.hint")}</p>
        </div>
      )}
      <ActionDialog
        open={reopening}
        onOpenChange={setReopening}
        title={t("moderation.reopen.title")}
        description={t("moderation.reopen.description")}
        confirmLabel={t("moderation.reopen.confirm")}
        noteLabel={t("moderation.reopen.note")}
        onConfirm={(texts) => reopen.mutateAsync(texts.note)}
      />
    </Section>
  );
}

/** How many reports a case shows before "show all": enough to judge, short enough to keep the actions close. */
const REPORTS_SHOWN = 5;

/** The newest few reports from the case itself; "show all" pages through every one of them. */
function Reports({
  caseId,
  total,
  latest,
}: {
  caseId: string;
  total: number;
  latest: admin.CaseReport[];
}) {
  const { t, i18n } = useTranslation("admin");
  const [showAll, setShowAll] = useState(false);
  const all = useInfiniteQuery({
    queryKey: ["admin", "case", caseId, "reports"],
    queryFn: ({ pageParam }) =>
      moderationClient().listCaseReports({ caseId, page: { cursor: pageParam, limit: 50 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled: showAll,
  });
  // Until the full list arrives, "show all" shows what the case came with.
  const reports = !showAll
    ? latest.slice(0, REPORTS_SHOWN)
    : all.data
      ? all.data.pages.flatMap((page) => page.reports)
      : latest;

  return (
    <Section title={t("moderation.reports.title", { count: total })}>
      {reports.length === 0 ? (
        <p className="px-4 py-4 text-sm text-ink-faint">{t("moderation.reports.empty")}</p>
      ) : (
        <ul className="divide-y divide-line">
          {reports.map((report) => (
            <li key={report.id} className="flex flex-col gap-1.5 px-4 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <UserCell user={report.reporter} fallback={t("moderation.reports.reporterGone")} />
                <ToneChip>{t(categoryKey(report.category))}</ToneChip>
                <span className="text-xs text-ink-soft">
                  {formatDateTime(i18n.language, report.createdAt)}
                </span>
              </div>
              {report.text ? (
                <p className="whitespace-pre-wrap break-words">{report.text}</p>
              ) : (
                <p className="text-ink-faint">{t("moderation.reports.noText")}</p>
              )}
              <Opened messages={report.opened} />
            </li>
          ))}
        </ul>
      )}
      {showAll && all.isLoadingError ? (
        <NotRead compact query={all} namespace="admin" />
      ) : showAll ? (
        <LoadMore query={all} />
      ) : (
        total > REPORTS_SHOWN && (
          <div className="border-t-2 border-line p-3">
            <Button size="sm" variant="ghost" block onClick={() => setShowAll(true)}>
              {t("moderation.reports.showAll", { count: total })}
            </Button>
          </div>
        )
      )}
    </Section>
  );
}

function Notes({
  caseId,
  notes,
  onAdded,
}: {
  caseId: string;
  notes: admin.CaseNote[];
  onAdded(): unknown;
}) {
  const { t, i18n } = useTranslation("admin");
  const form = useAppForm({
    defaultValues: { body: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await moderationClient().addCaseNote({ caseId, body: value.body.trim() });
        formApi.reset();
        toast.success(t("moderation.toast.noteAdded"));
        await onAdded();
      } catch (error) {
        showRefusal(formApi, error, { NOTE_INVALID: "body" }, "admin");
      }
    },
  });
  return (
    <Section
      title={t("moderation.notes.title")}
      aside={<span className="text-xs text-ink-faint">{t("moderation.notes.internal")}</span>}
    >
      {notes.length > 0 && (
        <ul className="divide-y divide-line">
          {notes.map((note) => (
            <li key={note.id} className="flex flex-col gap-1.5 px-4 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <UserCell user={note.author} fallback={t("common.system")} />
                <span className="text-xs text-ink-soft">
                  {formatDateTime(i18n.language, note.createdAt)}
                </span>
              </div>
              <p className="whitespace-pre-wrap break-words">{note.body}</p>
            </li>
          ))}
        </ul>
      )}
      <form.AppForm>
        <form.Form
          className={cn("flex flex-col gap-2 p-4", notes.length > 0 && "border-t-2 border-line")}
        >
          <form.AppField name="body" validators={{ onChange: staffNoteRule(true) }}>
            {(field) => (
              <field.TextArea
                namespace="admin"
                aria-label={t("moderation.notes.add")}
                placeholder={t("moderation.notes.placeholder")}
                maxLength={STAFF_NOTE_MAX}
              />
            )}
          </form.AppField>

          <form.Subscribe selector={(state) => state.values.body.trim() === ""}>
            {(empty) => (
              <form.SubmitButton
                size="sm"
                variant="secondary"
                className="self-end"
                disabled={empty}
              >
                {t("moderation.notes.add")}
              </form.SubmitButton>
            )}
          </form.Subscribe>
        </form.Form>
      </form.AppForm>
    </Section>
  );
}
