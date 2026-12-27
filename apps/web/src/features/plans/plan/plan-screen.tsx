import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, isNotFound, plans, toDate } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import {
  forgetPlan,
  formFromPlan,
  isHostLike,
  type PlanFormValue,
  planDay,
  planIcsEvent,
  planTimeText,
  toUpdateRequest,
  untilText,
} from "@tokuly/core/plans";
import {
  CANCEL_REASON_MAX,
  cancelReasonRule,
  PLAN_FIELD_OF_REASON,
} from "@tokuly/core/plans/rules";
import {
  BellRing,
  CalendarClock,
  CalendarPlus,
  DoorOpen,
  Flag,
  MapPin,
  MoreHorizontal,
  Pencil,
  XCircle,
} from "lucide-react";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { PlaceLink } from "#/components/named-links";
import { onDemand } from "#/components/on-demand";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { refuseFields, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import {
  CommentThread,
  commentsPart,
  showComments,
  useCommentsInAddress,
} from "#/features/comments";
import { ActionTiles, ReportDialog, TextLinkCard } from "#/features/engagement";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { answerPlan, planClient, usePlan } from "../api";
import { formatDay, planTimeZone, ymd } from "../dates";
import { buildIcs, downloadIcs } from "../ics";
import { PlanEmoji } from "../parts";
import { planOffers, planSubject, usePlanRuns } from "./actions";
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

/** `/plans/<id>`: a plan with everything around it — answers, people, the checklist, the cost split, comments. */
export function PlanScreen({ planId }: { planId: string }) {
  const { t } = useTranslation("plans");
  const { data: plan, isPending, error, refetch } = usePlan(planId);

  if (isPending) {
    return (
      <Page title={t("plan.title")} back="/plans" wide>
        <Skeleton className="h-52 rounded-card" />
        <Skeleton className="mt-4 h-32 rounded-card" />
      </Page>
    );
  }
  if (!plan) {
    return (
      <Page title={t("plan.title")} back="/plans" wide>
        {error && !isNotFound(error) ? (
          <LoadFailed error={error} retry={() => void refetch()} namespace="plans" />
        ) : (
          <EmptyState
            emoji="🫥"
            title={t("plan.notFound")}
            body={t("plan.notFoundBody")}
            action={
              <Link
                to="/plans"
                className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
              >
                {t("plan.backToPlans")}
              </Link>
            }
          />
        )}
      </Page>
    );
  }
  return <LoadedPlan plan={plan} />;
}

function LoadedPlan({ plan }: { plan: plans.Plan }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  /** The form as it was when editing began: what the update is told changed against. */
  const [editing, setEditing] = useState<PlanFormValue>();
  const [cancelling, setCancelling] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [reporting, setReporting] = useState(false);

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
  useJustMade(plan.id, t("plan.created"), () => next({ plan: planSubject(plan) }));

  const leave = useMutation({
    mutationFn: () => planClient().leavePlan({ planId: plan.id }),
    onSuccess: () => {
      forgetPlan(queryClient, plan.id);
      toast(t("plan.left"));
      void navigate({ to: "/plans" });
    },
    onError: (error) => {
      setLeaving(false);
      onError(error);
    },
  });

  const addToCalendar = () =>
    void buildIcs([planIcsEvent(plan, `${window.location.origin}/plans/${plan.id}`)]).then(
      (text) => downloadIcs(`${plan.title || "plan"}.ics`, text),
      (error: unknown) => toast.error(errorMessage(error, { namespace: "plans" })),
    );
  const hasDay = Boolean(plan.time?.start.case);
  const actions: MenuAction[] = [
    ...(isHostLike(plan) && !cancelled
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
    ...(iAmHost
      ? []
      : [{ label: t("plan.menu.report"), icon: <Flag />, onSelect: () => setReporting(true) }]),
    ...(iAmHost
      ? []
      : [
          {
            label: t("plan.menu.leave"),
            icon: <DoorOpen />,
            danger: true,
            onSelect: () => setLeaving(true),
          },
        ]),
    ...(iAmHost && !cancelled
      ? [
          {
            label: t("plan.menu.cancel"),
            icon: <XCircle />,
            danger: true,
            onSelect: () => setCancelling(true),
          },
        ]
      : []),
  ];
  const until = !cancelled && !plan.over ? untilText(i18n, plan.time, planTimeZone()) : undefined;
  const cancelledAt = toDate(plan.cancelledAt);

  return (
    <Page
      title={plan.title}
      back="/plans"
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
            <div className="flex items-start gap-4">
              <PlanEmoji emoji={plan.emoji} day={planDay(plan.time, planTimeZone())} size="lg" />
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl leading-tight font-black break-words">{plan.title}</h2>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {cancelled && <Chip className="bg-danger text-white">{t("plan.cancelled")}</Chip>}
                  {!cancelled && plan.over && <Chip>{t("plan.over")}</Chip>}
                  {until && <Chip className="bg-lime text-[#17122b]">{until}</Chip>}
                  {plan.pollId && (
                    <Link to="/plans/polls/$pollId" params={{ pollId: plan.pollId }}>
                      <Chip className="bg-sky text-[#17122b]">{t("plan.fromPoll")}</Chip>
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {cancelled && (
              <p className="mt-4 rounded-2xl bg-danger/10 px-4 py-3 text-sm font-bold">
                {t("plan.cancelledBanner", {
                  date: cancelledAt ? formatDay(ymd(cancelledAt), i18n.language) : "",
                })}
                {plan.cancelReason && (
                  <span className="mt-1 block font-normal">「{plan.cancelReason}」</span>
                )}
              </p>
            )}

            <dl className="mt-4 flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <dt className="grid size-9 shrink-0 place-items-center rounded-xl bg-sun text-[#17122b]">
                  <CalendarClock className="size-5" aria-label={t("plan.when")} />
                </dt>
                <dd className="min-w-0 flex-1 self-center font-bold" data-testid="plan-time">
                  {planTimeText(i18n, plan.time, planTimeZone())}
                </dd>
              </div>
              {plan.place?.name && (
                <div className="flex items-start gap-3">
                  <dt className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky text-[#17122b]">
                    <MapPin className="size-5" aria-label={t("plan.where")} />
                  </dt>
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
                    <dt className="grid size-9 shrink-0 place-items-center rounded-xl bg-pink text-white">
                      <BellRing className="size-5" aria-label={t("plan.reminders")} />
                    </dt>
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
                {plan.description}
              </p>
            )}
            <TextLinkCard text={plan.description} preview={plan.linkPreview} className="mt-2" />
            <p className="mt-4 text-sm font-bold text-ink-faint">
              {t("plan.hostedBy", { name: nameOf({ user: host }) })}
            </p>
          </Card>

          <ActionTiles offers={planOffers(plan, "page")} about={plan.title} runs={runs} />

          <RsvpCard plan={plan} />
          <Participants plan={plan} />
        </div>

        <div className="flex flex-col gap-6">
          <Checklist plan={plan} />
          <CostSplit plan={plan} />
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
        loading={leave.isPending}
        onConfirm={() => leave.mutate()}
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
        toast(t("plan.cancelledToast"));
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
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      try {
        await answerPlan(
          queryClient,
          plan.id,
          planClient().updatePlan(toUpdateRequest(plan.id, before, value, planTimeZone())),
        );
        onClose();
        toast.success(t("plan.saved"));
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
        footer={<form.SubmitButton form="plan-edit-form">{t("plan.save")}</form.SubmitButton>}
      >
        <form.Form id="plan-edit-form">
          <PlanFields form={form} withInvitees={false} />
        </form.Form>
      </Dialog>
    </form.AppForm>
  );
}
