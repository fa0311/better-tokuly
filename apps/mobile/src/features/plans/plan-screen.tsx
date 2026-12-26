import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, plans, toDate } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import {
  answerPlan,
  forgetPlan,
  formatDay,
  isHostLike,
  openItemCount,
  planDay,
  planKeys,
  planTimeText,
  todayYmd,
  untilText,
  ymd,
} from "@tokuly/core/plans";
import { router, Stack } from "expo-router";
import {
  Backpack,
  BellRing,
  CalendarClock,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Navigation,
  Receipt,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Card } from "#/components/card";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { PlaceLink } from "#/components/named-links";
import { LoadFailed, Page, Row, Section, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { CommentsSheet } from "#/features/comments";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { PlaceMap } from "#/features/map/place-map";
import { SERVER_URL } from "#/lib/config";
import { errorMessage, notThere } from "#/lib/errors";
import { openInMaps } from "#/lib/maps";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { asViewer, showPlanError } from "./actions";
import { sharePlanCalendar } from "./calendar-file";
import { usePlan, usePlanZone } from "./data";
import { Participants } from "./participants";
import { Chip, PlanEmoji, PlanMissing } from "./parts";
import { planOffers, planSubject, usePlanRuns } from "./plan-actions";
import { RsvpCard } from "./rsvp-card";

/**
 * A plan: when and where (on the map, and to the map app for the way
 * there), the reminders, the viewer's answer and everyone else's, and rows
 * to the checklist, the cost split and the comments.
 */
export function PlanScreen({ planId }: { planId: string }) {
  const { data: plan, isPending, isError, error, refetch, isLoadingError } = usePlan(planId);

  if (isPending) return <Spinner />;
  // A read that failed is not "not found": it says so and can be tried again.
  if (isLoadingError && !notThere(error))
    return <LoadFailed error={error} retry={() => void refetch()} />;
  if ((isError && notThere(error)) || !plan) return <PlanMissing />;
  return <LoadedPlan plan={plan} />;
}

function LoadedPlan({ plan }: { plan: plans.Plan }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const [menu, setMenu] = useState(false);
  const [reporting, setReporting] = useState(false);

  const cancelled = plan.status === plans.PlanStatus.CANCELLED;
  const iAmHost = plan.myRole === plans.PlanRole.HOST;
  const host = plan.participants.find((participant) => participant.role === plans.PlanRole.HOST);
  const until = !cancelled && !plan.over ? untilText(i18n, plan.time, zone) : undefined;
  const cancelledAt = toDate(plan.cancelledAt);
  const timed = plan.time?.start.case === "startAt";
  const openItems = openItemCount(plan, "bring") + openItemCount(plan, "todo");
  const reminders = [
    plan.remindDayBefore ? t("plans:plan.remindDayBefore") : "",
    plan.remindMinutesBefore > 0 && timed
      ? t("plans:plan.remindMinutes", { count: plan.remindMinutesBefore })
      : "",
  ].filter(Boolean);

  const { runs, sheets } = usePlanRuns(plan);
  const next = useNextStep(AFTER.planMade, runs);
  useJustMade(plan.id, t("plans:plan.created"), () => next({ plan: planSubject(plan) }));

  const cancel = useMutation({
    mutationFn: () =>
      asViewer((service) =>
        answerPlan(queryClient, plan.id, service.cancelPlan({ planId: plan.id, reason: "" })),
      ),
    onError: showPlanError,
  });
  const leave = useMutation({
    mutationFn: () => asViewer((service) => service.leavePlan({ planId: plan.id })),
    onSuccess: (response) => {
      if (!response) return;
      forgetPlan(queryClient, plan.id);
      if (router.canGoBack()) router.back();
      else router.replace("/plans");
    },
    onError: showPlanError,
  });

  const askFirst = (title: string, body: string, label: string, run: () => void) =>
    void confirm({
      title: title,
      description: body,
      confirmLabel: label,
      danger: true,
      onConfirm: run,
    });
  const actions: SheetAction[] = [
    ...(isHostLike(plan) && !cancelled
      ? [
          {
            key: "edit",
            label: t("plans:plan.menu.edit"),
            onPress: () => router.push(`/plans/${plan.id}/edit`),
          },
        ]
      : []),
    ...(plan.time?.start.case && !cancelled
      ? [
          {
            key: "calendar",
            label: t("plans:plan.menu.calendar"),
            onPress: () => void addToCalendar(plan),
          },
        ]
      : []),
    ...(iAmHost
      ? []
      : [
          {
            key: "report",
            label: t("plans:plan.menu.report"),
            onPress: () => setReporting(true),
          },
          {
            key: "leave",
            label: t("plans:plan.menu.leave"),
            destructive: true,
            onPress: () =>
              askFirst(
                t("plans:plan.leaveTitle"),
                t("plans:plan.leaveBody"),
                t("plans:plan.leaveConfirm"),
                () => leave.mutate(),
              ),
          },
        ]),
    ...(iAmHost && !cancelled
      ? [
          {
            key: "cancel",
            label: t("plans:plan.menu.cancel"),
            destructive: true,
            onPress: () =>
              askFirst(
                t("plans:plan.cancelTitle"),
                t("plans:plan.cancelBody"),
                t("plans:plan.cancelConfirm"),
                () => cancel.mutate(),
              ),
          },
        ]
      : []),
  ];

  return (
    <Page testID="plan-screen">
      <Stack.Screen
        options={{
          title: plan.title,
          headerRight: () => (
            <IconButton
              testID="plan-menu"
              label={t("plans:plan.menu.label")}
              icon={<MoreHorizontal size={22} color={colors.ink} />}
              onPress={() => setMenu(true)}
            />
          ),
        }}
      />
      <Card className="gap-4 p-4">
        <View className="flex-row items-start gap-4">
          <PlanEmoji emoji={plan.emoji} day={planDay(plan.time, zone)} size="lg" />
          <View className="flex-1 gap-1.5">
            <Text testID="plan-title" className="text-2xl font-black leading-8 text-ink">
              {plan.title}
            </Text>
            <View className="flex-row flex-wrap gap-1.5">
              {cancelled && (
                <Chip label={t("plans:plan.cancelled")} box="bg-danger" ink="#ffffff" />
              )}
              {!cancelled && plan.over && <Chip label={t("plans:plan.over")} box="bg-surface-3" />}
              {until && <Chip label={until} box="bg-lime" ink={INK_ON_BRIGHT} />}
            </View>
          </View>
        </View>
        {cancelled && (
          <View className="rounded-2xl bg-danger/10 px-4 py-3">
            <Text className="text-sm font-bold text-ink">
              {t("plans:plan.cancelledBanner", {
                date: cancelledAt
                  ? formatDay(ymd(cancelledAt, zone), i18n.language, todayYmd(zone))
                  : "",
              })}
            </Text>
            {plan.cancelReason ? (
              <Text className="mt-1 text-sm text-ink">「{plan.cancelReason}」</Text>
            ) : null}
          </View>
        )}
        <Fact icon={<CalendarClock size={20} color={INK_ON_BRIGHT} />} box="bg-sun">
          <Text testID="plan-time" className="font-bold text-ink">
            {planTimeText(i18n, plan.time, zone)}
          </Text>
        </Fact>
        {plan.place?.name ? (
          <Fact icon={<MapPin size={20} color={INK_ON_BRIGHT} />} box="bg-sky">
            <PlaceLink
              testID="plan-place"
              placeId={plan.place.placeId}
              location={plan.place.location}
              name={plan.place.name}
              className="font-bold text-ink"
            />
            {plan.place.address ? (
              <Text className="text-sm text-ink-soft">{plan.place.address}</Text>
            ) : null}
            {plan.place.location ? (
              <PlaceMap location={plan.place.location} />
            ) : (
              // Without a point there is no way there to offer, but its words can be looked up.
              <Pressable
                testID="plan-place-search"
                accessibilityRole="link"
                onPress={() => plan.place && openInMaps(plan.place)}
                className="min-h-11 flex-row items-center gap-1"
              >
                <Navigation size={14} color={colors.brand} />
                <Text className="text-sm font-black text-brand">
                  {t("mobile:plans.openInMaps")}
                </Text>
              </Pressable>
            )}
          </Fact>
        ) : null}
        {!cancelled && !plan.over && plan.time?.start.case && reminders.length > 0 && (
          <Fact icon={<BellRing size={20} color="#ffffff" />} box="bg-pink">
            <Text testID="plan-reminders" className="text-sm font-bold text-ink-soft">
              {reminders.join(" · ")}
            </Text>
          </Fact>
        )}
        {plan.description ? <Text className="leading-6 text-ink">{plan.description}</Text> : null}
        <TextLinkCard text={plan.description} preview={plan.linkPreview} />
        <Text className="text-sm font-bold text-ink-faint">
          {t("plans:plan.hostedBy", { name: nameOf({ user: host?.user }) })}
        </Text>
      </Card>

      <ActionTiles offers={planOffers(plan, "page")} about={plan.title} runs={runs} />
      <RsvpCard plan={plan} />
      <Participants plan={plan} />

      <Section title={t("mobile:plans.together")}>
        <Row
          testID="plan-checklist"
          icon={<RowIcon icon={<Backpack size={18} color={INK_ON_BRIGHT} />} box="bg-lime" />}
          label={t("plans:checklist.title")}
          hint={
            plan.checklist.length === 0
              ? t("mobile:plans.checklistNone")
              : openItems > 0
                ? t("mobile:plans.checklistLeft", { count: openItems })
                : t("mobile:plans.checklistDone")
          }
          onPress={() => router.push(`/plans/${plan.id}/checklist`)}
        />
        <Row
          testID="plan-split"
          icon={<RowIcon icon={<Receipt size={18} color={INK_ON_BRIGHT} />} box="bg-sun" />}
          label={t("plans:split.title")}
          hint={
            plan.expenseCount > 0
              ? t("mobile:plans.expenseCount", { count: plan.expenseCount })
              : t("plans:split.empty")
          }
          onPress={() => router.push(`/plans/${plan.id}/split`)}
        />
        <Row
          testID="plan-comments"
          icon={<RowIcon icon={<MessageCircle size={18} color={INK_ON_BRIGHT} />} box="bg-sky" />}
          label={t("comments:title")}
          hint={
            plan.commentCount > 0
              ? t("mobile:plans.commentCount", { count: plan.commentCount })
              : t("mobile:plans.commentsNone")
          }
          onPress={() => router.push(`/plans/${plan.id}/comments`)}
        />
      </Section>

      {/* The comments have a screen of their own; a link to one of them opens it here, over the plan. */}
      <CommentsSheet
        subject={{ type: common.SubjectType.PLAN, id: plan.id }}
        visible={false}
        onClose={() => {}}
        onChanged={() => void queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) })}
      />
      <ActionSheet
        visible={menu}
        title={plan.title}
        actions={actions}
        onClose={() => setMenu(false)}
      />
      {sheets}
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.PLAN, id: plan.id } : null}
        onClose={() => setReporting(false)}
      />
    </Page>
  );
}

const planUrl = (plan: plans.Plan) => `${SERVER_URL}/plans/${plan.id}`;

async function addToCalendar(plan: plans.Plan): Promise<void> {
  try {
    await sharePlanCalendar(plan, planUrl(plan));
  } catch (error) {
    toast.error(errorMessage(error, { namespace: "plans" }));
  }
}

/** The coloured tile in front of a row. */
function RowIcon({ icon, box }: { icon: ReactNode; box: string }) {
  return <View className={`size-8 items-center justify-center rounded-lg ${box}`}>{icon}</View>;
}

/** One line of what the plan is: a coloured icon and its text. */
function Fact({ icon, box, children }: { icon: ReactNode; box: string; children: ReactNode }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className={`size-9 items-center justify-center rounded-xl ${box}`}>{icon}</View>
      <View className="flex-1 self-center">{children}</View>
    </View>
  );
}
