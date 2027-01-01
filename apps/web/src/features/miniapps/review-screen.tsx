import { useStore } from "@tanstack/react-form";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toMillis } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { miniAppKeys, miniAppQueries } from "@tokuly/core/miniapps";
import { MINIAPPS_ANSWERS } from "@tokuly/core/miniapps/answers";
import { Ban } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, type Hold, useDecided } from "#/components/decided";
import { useHandleOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Dialog, DialogActions } from "#/components/ui/dialog";
import { Fact, Facts } from "#/components/ui/facts";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { SwitchRow } from "#/components/ui/switch";
import { ConsolePage, Section } from "#/features/admin/console";
import { REVIEW_NOTE_MAX, reviewNoteRule } from "#/features/dev/rules";
import { EmojiText } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { dev, localized, miniAppClient, NS, reviewClient } from "./api";
import { AppIcon } from "./app-icon";
import { CommandList, Sensitive } from "./parts";
import { REVIEW_LISTS, type ReviewList } from "./review-lists";

const LIST: Record<ReviewList, dev.MiniAppReviewList> = {
  waiting: dev.MiniAppReviewList.WAITING,
  published: dev.MiniAppReviewList.PUBLISHED,
  "taken-down": dev.MiniAppReviewList.TAKEN_DOWN,
};

/**
 * The staff console's mini apps: manifests waiting for review, longest first,
 * the ones people can open, and the ones taken down. A decision names the
 * revision it was made on; one the owner changed since comes back as outdated
 * and is read again. Nobody decides on their own app.
 */
export function ReviewScreen({ list }: { list: ReviewList }) {
  const { t } = useTranslation(NS);
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <ConsolePage title={t("review.title")} oneColumn>
      <div className="flex flex-col gap-4">
        <ChoiceChips
          label={t("common:choose.show")}
          options={REVIEW_LISTS.map((value) => ({ value, label: t(`review.lists.${value}`) }))}
          value={list}
          onChange={(next) =>
            void navigate({
              to: "/admin/mini-apps",
              search: { list: next === "waiting" ? undefined : next },
              replace: true,
              resetScroll: false,
            })
          }
        />
        <SearchField
          value={text}
          onChange={setText}
          maxLength={50}
          placeholder={t("store.search")}
          data-testid="mini-app-search"
        />
        <List list={list} query={query} />
      </div>
    </ConsolePage>
  );
}

function List({ list, query }: { list: ReviewList; query: string }) {
  const { t } = useTranslation(NS);
  const queue = useInfiniteQuery({
    queryKey: [...miniAppKeys.queue, list, query],
    queryFn: ({ pageParam }) =>
      reviewClient().listMiniAppReviews({
        list: LIST[list],
        query,
        page: { limit: 20, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    // While a new search is on its way the last results of this list stay.
    placeholderData: (previous, of) => (of?.queryKey[2] === list ? previous : undefined),
  });
  // What the permissions mean is read before the cards show, so that no card grows after. Unread is quiet: a card
  // then has the permission's own name.
  const words = useQuery(miniAppQueries.scopes(miniAppClient));
  const reviews = useDecided(
    queue.data?.pages.flatMap((page) => page.reviews) ?? [],
    revisionOf,
    `${list}:${query}`,
  );
  if (notRead(queue))
    return <NotRead query={queue} namespace={NS} loading={<Skeleton className="h-48" />} />;
  if (words.isPending) return <Skeleton className="h-48" />;
  if (reviews.rows.length === 0) {
    if (query) return <EmptyState emoji="🔍" title={t("store.noMatch")} />;
    if (list !== "waiting") return <EmptyState emoji="✨" title={t(`review.none.${list}`)} />;
    return <EmptyState emoji="🎉" title={t("review.emptyTitle")} body={t("review.emptyBody")} />;
  }
  return (
    <div className="flex flex-col gap-4">
      {reviews.rows.map((review) => (
        <ReviewCard
          key={revisionOf(review)}
          review={review}
          list={list}
          said={reviews.saidOf(review)}
          hold={(answer) => reviews.hold(answer, review)}
          onDecided={(kind) => reviews.decide(review, t(`review.kinds.${kind}`))}
        />
      ))}
      <LoadMore query={queue} />
    </div>
  );
}

const revisionOf = ({ appId, revision }: dev.MiniAppReview) => `${appId}:${revision}`;

/** One mini app: the copy the list is about (the draft that waits, or the one people open), and what to do with it. */
function ReviewCard({
  review,
  list,
  said,
  hold,
  onDecided,
}: {
  review: dev.MiniAppReview;
  list: ReviewList;
  said: string | undefined;
  hold: Hold;
  onDecided(kind: dev.MiniAppDecisionKind): void;
}) {
  const handleOf = useHandleOf();
  const { t } = useTranslation(NS);
  const me = useMe();
  const manifest = list === "published" ? review.live : review.draft;
  const before = list === "waiting" ? review.live : undefined;
  const owner = review.app?.owner;
  const own = owner?.id === me?.user?.id;
  if (!manifest) return null;
  return (
    <Section className="flex flex-col gap-3 p-4" data-testid="mini-app-review">
      <div className="flex items-center gap-3">
        <AppIcon icon={manifest.icon} name={manifest.name} className="size-12" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black">
            <EmojiText text={manifest.name} />
          </p>
          <p className="flex items-center gap-1.5 truncate text-sm text-ink-soft">
            {owner && <Avatar user={owner} size="xs" />}
            {handleOf({ user: owner })} · <EmojiText text={review.app?.name ?? ""} />
          </p>
        </div>
        {before && <Chip>{t("review.update")}</Chip>}
      </div>
      <Facts className="text-sm">
        <Fact stack label={t("review.launchUrl")}>
          <span className="block font-mono text-xs break-all">
            {shownAddress(manifest.launchUrl)}
          </span>
          {before && before.launchUrl !== manifest.launchUrl && (
            <span className="block font-mono text-xs break-all text-ink-faint line-through">
              {shownAddress(before.launchUrl)}
            </span>
          )}
        </Fact>
        {manifest.description && (
          <Fact stack label={t("review.description")}>
            <EmojiText text={manifest.description} />
          </Fact>
        )}
        {(manifest.commands.length > 0 || Boolean(before?.commands.length)) && (
          <Fact stack label={t("about.commands")}>
            {manifest.commands.length === 0 ? (
              t("review.noCommands")
            ) : (
              <CommandList commands={manifest.commands} review={{ before: before?.commands }} />
            )}
          </Fact>
        )}
        <Fact stack label={t("review.scopes")}>
          <Permissions scopes={manifest.scopes} before={before?.scopes} />
        </Fact>
      </Facts>
      {list !== "taken-down" && (
        <AdultsOnlyRow review={review} manifest={manifest} settled={own || said !== undefined} />
      )}
      {own ? (
        <p className="rounded-2xl bg-surface-2 px-3.5 py-3 text-sm font-bold text-ink-soft">
          {t("review.own")}
        </p>
      ) : list === "waiting" ? (
        <DecisionPlace said={said}>
          <Decide review={review} hold={hold} onDecided={onDecided} />
        </DecisionPlace>
      ) : list === "published" ? (
        <DecisionPlace said={said}>
          <TakeDown appId={review.appId} name={manifest.name} hold={hold} onDecided={onDecided} />
        </DecisionPlace>
      ) : null}
      {/* Last: the switch above adds a line to it, and nothing to press moves. */}
      {review.decisions.length > 0 && <Decisions decisions={review.decisions} />}
    </Section>
  );
}

/** What a mini app may be given, in the words people agree to; `before` marks what the approved copy did not ask for. */
function Permissions({ scopes, before }: { scopes: string[]; before?: string[] }) {
  const { t, i18n } = useTranslation(NS);
  const words = useQuery(miniAppQueries.scopes(miniAppClient));
  if (scopes.length === 0) return t("about.noGrants");
  return (
    <ul className="flex flex-col gap-1.5" data-testid="review-permissions">
      {scopes.map((scope) => (
        <li
          key={scope}
          className="flex items-start justify-between gap-3 rounded-2xl bg-surface-2 px-3 py-2"
        >
          <span className="min-w-0">
            <span className="block font-mono text-xs font-bold">{scope}</span>
            <span className="block min-h-5">
              {localized(
                words.data?.find((known) => known.scope === scope)?.description,
                i18n.language,
              )}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            {before && !before.includes(scope) && (
              <Chip className="bg-lime text-[#17122b]">{t("review.newScope")}</Chip>
            )}
            {words.data?.find((known) => known.scope === scope)?.sensitive && <Sensitive />}
          </span>
        </li>
      ))}
    </ul>
  );
}

function AdultsOnlyRow({
  review,
  manifest,
  settled,
}: {
  review: dev.MiniAppReview;
  manifest: dev.MiniAppManifest;
  /** Not theirs to change, or decided. */
  settled: boolean;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const mark = useMutation({
    mutationFn: (adultsOnly: boolean) =>
      reviewClient().markMiniApp({ appId: review.appId, adultsOnly }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: miniAppKeys.queue }),
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return (
    <div className="rounded-2xl border-2 border-line">
      <SwitchRow
        label={t("review.adultsOnly")}
        hint={t(manifest.adultsOnly ? "review.adultsOnlyByDeveloper" : "review.adultsOnlyHint")}
        checked={manifest.adultsOnly || (mark.isPending ? mark.variables : review.markedAdultsOnly)}
        disabled={settled || manifest.adultsOnly}
        sending={mark.isPending}
        onChange={(on) => mark.mutate(on)}
      />
    </div>
  );
}

/** What staff decided on this one before, newest first. */
function Decisions({ decisions }: { decisions: dev.MiniAppDecision[] }) {
  const handleOf = useHandleOf();
  const { t, i18n } = useTranslation(NS);
  return (
    <section className="text-sm">
      <Heading level={4} className="mb-1">
        {t("review.decisions")}
      </Heading>
      <ul className="flex flex-col gap-1.5" data-testid="review-decisions">
        {decisions.map((decision) => (
          <li key={`${decision.decidedAt?.seconds}:${decision.decidedAt?.nanos}`}>
            <span className="font-bold">{t(`review.kinds.${decision.kind}`)}</span>{" "}
            <span className="text-xs text-ink-soft">
              {decision.decidedAt && compactAge(i18n, toMillis(decision.decidedAt))}
              {decision.moderator && ` · ${handleOf({ user: decision.moderator })}`}
            </span>
            {decision.reason && (
              <span className="block break-words text-ink-soft">{decision.reason}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

const NOTE_REASONS = { REVIEW_NOTE_REQUIRED: "note", REVIEW_NOTE_TOO_LONG: "note" } as const;

function Decide({
  review,
  hold,
  onDecided,
}: {
  review: dev.MiniAppReview;
  hold: Hold;
  onDecided(kind: dev.MiniAppDecisionKind): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { note: "", decision: "approve" as "approve" | "decline" },
    onSubmit: async ({ value, formApi }) => {
      const approve = value.decision === "approve";
      try {
        await hold(
          reviewClient().reviewMiniApp({
            appId: review.appId,
            revision: review.revision,
            approve,
            note: value.note.trim(),
          }),
        );
        say(MINIAPPS_ANSWERS, approve ? "review.approved" : "review.rejected");
        onDecided(approve ? dev.MiniAppDecisionKind.APPROVED : dev.MiniAppDecisionKind.REJECTED);
        formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, NOTE_REASONS, NS);
      }
      await queryClient.invalidateQueries({ queryKey: miniAppKeys.queue });
    },
  });
  const guard = useLeaveGuard(useStore(form.store, (state) => state.values.note.trim() !== ""));
  return (
    <form.AppForm>
      {guard.question}
      <form.Form className="flex flex-col gap-3">
        <form.AppField name="note" validators={{ onChange: reviewNoteRule }}>
          {(field) => (
            <field.TextArea
              namespace={NS}
              label={t("review.note")}
              hint={t("review.noteHint")}
              maxLength={REVIEW_NOTE_MAX}
            />
          )}
        </form.AppField>
        <div className="flex flex-wrap gap-2">
          <form.SubmitButton name="decision" value="approve">
            {t("review.approve")}
          </form.SubmitButton>
          <form.Subscribe selector={(state) => state.values.note.trim() === ""}>
            {(empty) => (
              <form.SubmitButton
                name="decision"
                value="decline"
                variant="secondary"
                disabled={empty}
              >
                {t("review.reject")}
              </form.SubmitButton>
            )}
          </form.Subscribe>
        </div>
      </form.Form>
    </form.AppForm>
  );
}

function TakeDown({
  appId,
  name,
  hold,
  onDecided,
}: {
  appId: string;
  name: string;
  hold: Hold;
  onDecided(kind: dev.MiniAppDecisionKind): void;
}) {
  const { t } = useTranslation(NS);
  const { t: tc } = useTranslation("common");
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const form = useAppForm({
    defaultValues: { note: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await hold(reviewClient().takeDownMiniApp({ appId, reason: value.note.trim() }));
        setOpen(false);
        say(MINIAPPS_ANSWERS, "review.takenDown");
        onDecided(dev.MiniAppDecisionKind.TAKEN_DOWN);
      } catch (error) {
        showRefusal(formApi, error, NOTE_REASONS, NS);
      }
      await queryClient.invalidateQueries({ queryKey: miniAppKeys.queue });
    },
  });
  const sending = useStore(form.store, (state) => state.isSubmitting);
  return (
    <>
      <Button
        variant="secondary"
        icon={<Ban className="size-4" />}
        className="self-start"
        onClick={() => setOpen(true)}
      >
        {t("review.takeDown")}
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        dismissible={!sending}
        title={t("review.takeDownTitle", { name })}
        description={t("review.takeDownLead")}
      >
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <form.AppField name="note" validators={{ onChange: reviewNoteRule }}>
              {(field) => (
                <field.TextArea
                  namespace={NS}
                  label={t("review.takeDownReason")}
                  maxLength={REVIEW_NOTE_MAX}
                />
              )}
            </form.AppField>
            <DialogActions>
              <Button variant="ghost" onClick={() => setOpen(false)} disabled={sending}>
                {tc("actions.cancel")}
              </Button>
              <form.Subscribe selector={(state) => state.values.note.trim() === ""}>
                {(empty) => (
                  <form.SubmitButton variant="danger" disabled={empty}>
                    {t("review.takeDown")}
                  </form.SubmitButton>
                )}
              </form.Subscribe>
            </DialogActions>
          </form.Form>
        </form.AppForm>
      </Dialog>
    </>
  );
}
