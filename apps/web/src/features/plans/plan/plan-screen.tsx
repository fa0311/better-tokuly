import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, community, plans, toDate } from "@tokuly/api";
import { AFTER, BELONGED } from "@tokuly/core/actions";
import { can, communityHref, imageUrl, isMember } from "@tokuly/core/community";
import { quoted } from "@tokuly/core/format";
import {
  dropPlan,
  formFromPlan,
  type PlanFormValue,
  planDay,
  planIcsEvent,
  planOffers,
  planPhase,
  planSubject,
  planTimeText,
  runsPlan,
  toUpdateRequest,
  untilText,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import {
  CANCEL_REASON_MAX,
  cancelReasonRule,
  PLAN_FIELD_OF_REASON,
} from "@tokuly/core/plans/rules";
import {
  BellRing,
  CalendarClock,
  CalendarPlus,
  Check,
  DoorOpen,
  ExternalLink,
  Flag,
  History,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
  Video,
  XCircle,
} from "lucide-react";
import { type ReactNode, Suspense, useState } from "react";
import { toast } from "sonner";
import { UserLink, UserName } from "#/components/identity";
import { PlaceLink } from "#/components/named-links";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button, buttonLook } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { oweFocus } from "#/components/ui/focus-place";
import {
  changedFrom,
  refuseFields,
  savedWhole,
  showRefusal,
  useAppForm,
} from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { IconTile } from "#/components/ui/icon-tile";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Page, Skeleton } from "#/components/ui/page";
import {
  CommentThread,
  commentsPart,
  showComments,
  useCommentsInAddress,
} from "#/features/comments";
import { ContentHistoryDialog } from "#/features/community/mod-dialogs";
import { CommunityIcon } from "#/features/community/parts";
import { useCommunityTopic } from "#/features/community/topic";
import { EmojiText } from "#/features/emoji";
import { ActionTiles, ReactionBar, ReportDialog, TextLinkCard } from "#/features/engagement";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { answerPlan, keys, planClient, usePlan } from "../api";
import { formatDay, planTimeZone, ymd } from "../dates";
import { buildIcs, downloadIcs } from "../ics";
import { PlanEmoji } from "../parts";
import { usePlanCommunity, usePlanRuns } from "./actions";
import { Answered } from "./answered";
import { CheckIn } from "./check-in";
import { Checklist } from "./checklist";
import { Participants } from "./participants";
import { PlanFields } from "./plan-form";
import { RsvpCard } from "./rsvp";
import { CostSplit } from "./split";

// The map library is big: it loads when a plan with a place on the map is opened.
const StaticMapPreview = onDemand(
  () => import("#/features/map").then((module) => module.StaticMapPreview),
  "notice",
);

/**
 * `/plans/<id>`: a plan with everything around it — answers, people, the checklist, the cost split,
 * comments. The same page for one among friends and one of a community, which says who answers it.
 */
export function PlanScreen({ planId }: { planId: string }) {
  const { t } = useTranslation("plans");
  const query = usePlan(planId);
  const plan = query.data;
  const circle = usePlanCommunity(plan);
  // Answers and changes to a community's plan are told on its topic, those among friends to each.
  useCommunityTopic(circle.data);

  // The community's own refusal is worded as its page words it.
  if (plan?.community && (notRead(circle) || !circle.data))
    return (
      <Page title={t("plan.title")} back={communityHref(plan.community.handle)} wide>
        <NotRead query={circle} namespace="community" loading={<PlanSkeleton />} />
      </Page>
    );
  if (notRead(query) || !plan)
    return (
      <Page title={t("plan.title")} back="/plans" wide>
        <NotRead
          query={query}
          namespace="plans"
          loading={<PlanSkeleton />}
          gone={
            <Link to="/plans" className={buttonLook()}>
              {t("plan.backToPlans")}
            </Link>
          }
        />
      </Page>
    );
  return <LoadedPlan plan={plan} community={circle.data ?? undefined} />;
}

const PlanSkeleton = () => (
  <>
    <Skeleton className="h-52 rounded-card" />
    <Skeleton className="mt-4 h-32 rounded-card" />
  </>
);

function LoadedPlan({
  plan,
  community: c,
}: {
  plan: plans.Plan;
  /** Whose plan it is; friends without one. */
  community: community.Community | undefined;
}) {
  const { t, i18n } = useTranslation("plans");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  /** The form as it was when editing began: what the update is told changed against. */
  const [editing, setEditing] = useState<PlanFormValue>();
  const [cancelling, setCancelling] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [history, setHistory] = useState(false);

  const cancelled = plan.status === plans.PlanStatus.CANCELLED;
  const host = plan.participants.find(
    (participant) => participant.role === plans.PlanRole.HOST,
  )?.user;
  const iAmHost = plan.myRole === plans.PlanRole.HOST;
  const subject = { type: common.SubjectType.PLAN, id: plan.id };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "plans" }));

  const { runs, sheets } = usePlanRuns(plan, { comments: showComments });
  useCommentsInAddress();
  const next = useNextStep(AFTER.planMade, runs);
  useJustMade(
    plan.id,
    (step) => say(PLANS_ANSWERS, "plan.created", {}, step),
    () => next({ plan: planSubject(plan) }),
  );

  // Gone once the page is left: whoever comes back to it is told so, and nothing reads it again.
  const forget = () => queryClient.setQueryData(keys.plan(plan.id), null);
  const leave = useMutation({
    mutationFn: () => planClient().leavePlan({ planId: plan.id }),
    onSuccess: () => {
      dropPlan(queryClient, plan.id, { deleted: false });
      say(PLANS_ANSWERS, "plan.left");
      oweFocus();
      void navigate({ to: BELONGED.plan.list }).then(forget);
    },
    onError,
  });

  const back = c ? `${communityHref(c.handle)}?tab=events` : BELONGED.plan.list;
  const remove = useMutation({
    mutationFn: () => planClient().deletePlan({ planId: plan.id }),
    onSuccess: () => {
      dropPlan(queryClient, plan.id, { deleted: true });
      say(PLANS_ANSWERS, "plan.deleted");
      oweFocus();
      void navigate({ href: back }).then(forget);
    },
    onError,
  });

  const addToCalendar = () =>
    void buildIcs([planIcsEvent(plan, `${window.location.origin}/plans/${plan.id}`)]).then(
      (text) => downloadIcs(`${plan.title || "plan"}.ics`, text),
      (error: unknown) => toast.error(errorMessage(error, { namespace: "plans" })),
    );
  const hasDay = Boolean(plan.time?.start.case);
  const actions: MenuAction[] = [
    ...(runsPlan(plan) && !cancelled
      ? [
          {
            label: t("plan.menu.edit"),
            icon: <Pencil />,
            onSelect: () => {
              const form = formFromPlan(plan, planTimeZone());
              setEditing(form);
            },
          },
        ]
      : []),
    ...(hasDay && !cancelled
      ? [{ label: t("plan.menu.calendar"), icon: <CalendarPlus />, onSelect: addToCalendar }]
      : []),
    ...(c && can(c, community.Permission.MODERATE_CONTENT)
      ? [
          {
            label: t("community:history.action"),
            icon: <History />,
            onSelect: () => setHistory(true),
          },
        ]
      : []),
    ...(iAmHost || (c && runsPlan(plan))
      ? []
      : [{ label: t("plan.menu.report"), icon: <Flag />, onSelect: () => setReporting(true) }]),
    // Nobody was put in a community's plan: whoever does not come answers so.
    ...(iAmHost || c
      ? []
      : [
          {
            label: t("plan.menu.leave"),
            icon: <DoorOpen />,
            danger: true,
            onSelect: () => setLeaving(true),
          },
        ]),
    ...(plan.myRights?.cancel
      ? [
          {
            label: t("plan.menu.cancel"),
            icon: <XCircle />,
            danger: true,
            onSelect: () => setCancelling(true),
          },
        ]
      : []),
    ...(plan.myRights?.delete
      ? [
          {
            label: t("plan.menu.delete"),
            icon: <Trash2 />,
            danger: true,
            onSelect: () => setDeleting(true),
          },
        ]
      : []),
  ];
  const phase = planPhase(plan, planTimeZone());
  const until = !cancelled && !plan.over ? untilText(i18n, plan.time, planTimeZone()) : undefined;
  const cancelledAt = toDate(plan.cancelledAt);
  const cover = imageUrl(plan.cover, 640);
  // What the members have among themselves: nobody else sees who brings what and who owes whom.
  const among = !c || isMember(c);

  return (
    <Page
      title={plan.title}
      back={back}
      wide
      actions={
        <Menu
          title={plan.title}
          actions={actions}
          trigger={
            <Button variant="ghost" size="icon" aria-label={t("plan.menu.label")}>
              <MoreHorizontal className="size-6" />
            </Button>
          }
        />
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Card className="animate-pop-in">
            {cover && (
              <img
                src={cover}
                alt=""
                className="mb-4 aspect-[3/1] w-full rounded-2xl object-cover"
              />
            )}
            {c && (
              <Link
                to="/g/$handle"
                params={{ handle: c.handle }}
                className="mb-3 flex items-center gap-2 text-sm font-black text-brand"
              >
                <CommunityIcon community={c} size="sm" />
                <span className="min-w-0 truncate">
                  <EmojiText text={c.name} />
                </span>
              </Link>
            )}
            <div className="flex items-start gap-4">
              <PlanEmoji emoji={plan.emoji} day={planDay(plan.time, planTimeZone())} size="lg" />
              <div className="min-w-0 flex-1">
                <Heading level={1}>
                  <EmojiText text={plan.title} />
                </Heading>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {cancelled && (
                    <Chip className="bg-danger text-[#17122b]">{t("plan.cancelled")}</Chip>
                  )}
                  {!cancelled && plan.over && <Chip>{t("plan.over")}</Chip>}
                  {!cancelled && phase === "running" && (
                    <Chip className="bg-lime text-[#17122b]">{t("plan.running")}</Chip>
                  )}
                  {plan.myCheckedInAt && (
                    <Chip className="bg-mint text-[#17122b]">
                      <Check className="size-3" />
                      {t("checkIn.done")}
                    </Chip>
                  )}
                  {until && phase !== "running" && (
                    <Chip className="bg-lime text-[#17122b]">{until}</Chip>
                  )}
                  {plan.pollId && (
                    <Link to="/plans/polls/$pollId" params={{ pollId: plan.pollId }}>
                      <Chip className="bg-sky text-[#17122b]">{t("plan.fromPoll")}</Chip>
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {cancelled && (
              <Notice tone="danger" className="mt-4">
                {t("plan.cancelledBanner", {
                  date: cancelledAt ? formatDay(ymd(cancelledAt), i18n.language) : "",
                })}
                {plan.cancelReason && (
                  <span className="mt-1 block font-normal">
                    {quoted(i18n.language, plan.cancelReason)}
                  </span>
                )}
              </Notice>
            )}

            <dl className="mt-4 flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <FactIcon tint="bg-sun">
                  <CalendarClock aria-label={t("plan.when")} />
                </FactIcon>
                <dd className="min-w-0 flex-1 self-center font-bold" data-testid="plan-time">
                  {planTimeText(i18n, plan.time, planTimeZone())}
                </dd>
              </div>
              {plan.online && (
                <div className="flex items-start gap-3">
                  <FactIcon tint="bg-sky">
                    <Video aria-label={t("plan.where")} />
                  </FactIcon>
                  <dd className="min-w-0 flex-1 self-center">
                    <span className="block font-bold">{t("plan.online")}</span>
                    {/^https?:\/\//.test(plan.onlineUrl) ? (
                      <a
                        href={plan.onlineUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-bold break-all text-brand"
                      >
                        {plan.onlineUrl}
                        <ExternalLink className="size-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="block text-sm text-ink-soft">
                        {t(
                          c && plan.myRsvp !== plans.Rsvp.GOING
                            ? "plan.onlineUrlHint"
                            : "plan.noOnlineUrl",
                        )}
                      </span>
                    )}
                  </dd>
                </div>
              )}
              {plan.place?.name && (
                <div className="flex items-start gap-3">
                  <FactIcon tint="bg-sky">
                    <MapPin aria-label={t("plan.where")} />
                  </FactIcon>
                  <dd className="min-w-0 flex-1 self-center">
                    <PlaceLink
                      placeId={plan.place.placeId}
                      location={plan.place.location}
                      name={plan.place.name}
                      className="block break-words font-bold"
                    />
                    {plan.place.address && (
                      <span className="block text-sm break-words text-ink-soft">
                        {plan.place.address}
                      </span>
                    )}
                    {plan.place.location && (
                      <Suspense fallback={<Skeleton className="mt-2 h-32" />}>
                        <StaticMapPreview
                          lat={plan.place.location.lat}
                          lng={plan.place.location.lng}
                          label={plan.place.name}
                          className="mt-2 aspect-auto h-32"
                        />
                      </Suspense>
                    )}
                  </dd>
                </div>
              )}
              {!cancelled &&
                !plan.over &&
                hasDay &&
                (plan.remindDayBefore || plan.remindMinutesBefore > 0) && (
                  <div className="flex items-start gap-3">
                    <FactIcon tint="bg-pink">
                      <BellRing aria-label={t("plan.reminders")} />
                    </FactIcon>
                    <dd className="min-w-0 flex-1 self-center text-sm font-bold text-ink-soft">
                      {[
                        plan.remindDayBefore ? t("plan.remindDayBefore") : "",
                        plan.remindMinutesBefore > 0 && plan.time?.start.case === "startAt"
                          ? t("plan.remindMinutes", { count: plan.remindMinutesBefore })
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" · ") || t("plan.remindDayBefore")}
                    </dd>
                  </div>
                )}
            </dl>
            {plan.description && (
              <p className="mt-4 leading-relaxed break-words whitespace-pre-wrap">
                <EmojiText text={plan.description} />
              </p>
            )}
            <TextLinkCard text={plan.description} preview={plan.linkPreview} className="mt-2" />
            {host && (
              <UserLink
                user={host}
                className="mt-4 flex items-center gap-2 text-sm"
                data-testid="plan-host"
              >
                <Avatar user={host} size="sm" />
                <span className="text-ink-soft">{t("people.host")}</span>
                <span className="truncate font-bold">
                  <UserName user={host} link={false} />
                </span>
              </UserLink>
            )}
            <ReactionBar subject={subject} className="mt-4" />
          </Card>

          <ActionTiles
            offers={planOffers(plan, c, { surface: "page", client: "web" })}
            about={plan.title}
            runs={runs}
          />

          <RsvpCard plan={plan} community={c} />
          <CheckIn plan={plan} community={c} />
          {c ? plan.myRights?.seePeople && <Answered plan={plan} /> : <Participants plan={plan} />}
        </div>

        <div className="flex flex-col gap-6">
          {among && (
            <>
              <Checklist plan={plan} />
              <CostSplit plan={plan} />
            </>
          )}
          <div {...commentsPart}>
            <CommentThread subject={subject} />
          </div>
        </div>
      </div>

      {editing && (
        <PlanEditDialog plan={plan} before={editing} onClose={() => setEditing(undefined)} />
      )}
      <CancelDialog planId={plan.id} open={cancelling} onOpenChange={setCancelling} />
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title={t("plan.leaveTitle")}
        description={t("plan.leaveBody")}
        confirmLabel={t("plan.leaveConfirm")}
        danger
        send={() => leave.mutateAsync()}
      />
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("plan.deleteTitle")}
        description={t("plan.deleteBody")}
        confirmLabel={t("plan.menu.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
      <ContentHistoryDialog
        content={history ? { case: "planId", value: plan.id } : undefined}
        onClose={() => setHistory(false)}
      />
      {sheets}
      <ReportDialog
        subject={subject}
        open={reporting}
        onOpenChange={setReporting}
        label={plan.title}
      />
    </Page>
  );
}

/** Calls a plan off, with a word to those invited when there is one. */
function CancelDialog({
  planId,
  open,
  onOpenChange,
}: {
  planId: string;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await answerPlan(
          queryClient,
          planId,
          planClient().cancelPlan({ planId, reason: value.reason.trim() }),
        );
        onOpenChange(false);
        say(PLANS_ANSWERS, "plan.cancelledToast");
      } catch (error) {
        showRefusal(formApi, error, { REASON_TOO_LONG: "reason" }, "plans");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("plan.cancelTitle")}
        description={t("plan.cancelBody")}
        submitLabel={t("plan.cancelConfirm")}
        danger
      >
        <form.AppField name="reason" validators={{ onChange: cancelReasonRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              label={t("plan.cancelReason")}
              placeholder={t("plan.cancelReasonPlaceholder")}
              maxLength={CANCEL_REASON_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/** Changing a plan: only what changed is sent, so someone else's change made meanwhile stays. */
function PlanEditDialog({
  plan,
  before,
  onClose,
}: {
  plan: plans.Plan;
  before: PlanFormValue;
  onClose(): void;
}) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  /** A cover is on its way. */
  const [busy, setBusy] = useState(false);
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      try {
        await answerPlan(
          queryClient,
          plan.id,
          planClient().updatePlan(
            toUpdateRequest(plan.id, changedFrom(formApi, before), value, planTimeZone()),
          ),
        );
        if (savedWhole(formApi, value)) onClose();
        say(PLANS_ANSWERS, "plan.saved");
      } catch (error) {
        const text = refuseFields(formApi, error, PLAN_FIELD_OF_REASON, "plans");
        if (text) toast.error(text);
      }
    },
  });
  return (
    <form.AppForm>
      <Dialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("plan.editTitle")}
        footer={
          <form.SubmitButton form="plan-edit-form" disabled={busy}>
            {t("plan.save")}
          </form.SubmitButton>
        }
      >
        <form.Form id="plan-edit-form">
          <form.UnsentFields />
          <PlanFields
            form={form}
            withInvitees={false}
            offered={undefined}
            cover={plan.cover}
            onBusy={setBusy}
          />
        </form.Form>
      </Dialog>
    </form.AppForm>
  );
}

/** What a line of the plan is about, as an icon whose name says it. */
function FactIcon({ tint, children }: { tint: string; children: ReactNode }) {
  return (
    // Drawn by hand: an icon in the place of the label.
    <dt className="shrink-0">
      <IconTile look="plain" tint={tint} size="sm">
        {children}
      </IconTile>
    </dt>
  );
}
