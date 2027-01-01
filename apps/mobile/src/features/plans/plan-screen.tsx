import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, community, plans, toDate } from "@tokuly/api";
import { AFTER, BELONGED } from "@tokuly/core/actions";
import { can, isMember } from "@tokuly/core/community";
import { quoted } from "@tokuly/core/format";
import {
  answerPlan,
  dropPlan,
  formatDay,
  openItemCount,
  planDay,
  planKeys,
  planOffers,
  planPhase,
  planSubject,
  planTimeText,
  runsPlan,
  todayYmd,
  untilText,
  ymd,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { CANCEL_REASON_MAX, cancelReasonRule } from "@tokuly/core/plans/rules";
import { Image } from "expo-image";
import { router, Stack } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  Backpack,
  BellRing,
  CalendarClock,
  CalendarPlus,
  CircleX,
  DoorOpen,
  Flag,
  History,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Receipt,
  Trash2,
  Video,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Card, Chip } from "#/components/card";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { showRefusal, submitForm, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName } from "#/components/identity";
import { PlaceLink } from "#/components/named-links";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Page, Row, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { CommentsSheet } from "#/features/comments";
import { HistorySheet } from "#/features/community/manage/sheets";
import { CommunityIcon } from "#/features/community/parts";
import { useCommunitySubject } from "#/features/community/subject";
import { useCommunityTopic } from "#/features/community/topic";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { ReactionBar } from "#/features/engagement/reactions";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { PlaceMap } from "#/features/map/place-map";
import { useWrite } from "#/features/session/use-write";
import { BANNER_FRAME } from "#/features/settings/profile-image";
import { SERVER_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useLeavesOnceGone } from "#/lib/once-gone";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { asViewer, showPlanError } from "./actions";
import { Answered } from "./answered";
import { sharePlanCalendar } from "./calendar-file";
import { CheckIn } from "./check-in";
import { usePlan, usePlanZone } from "./data";
import { Participants } from "./participants";
import { PlanEmoji, PlanMissing } from "./parts";
import { usePlanCommunity, usePlanRuns } from "./plan-actions";
import { RsvpCard } from "./rsvp-card";

/**
 * A plan: when and where (on the map), the reminders, the viewer's answer
 * and everyone else's, and rows to the checklist, the cost split and the comments. The same page for
 * one among friends and one of a community, which says who answers it.
 */
export function PlanScreen({ planId }: { planId: string }) {
  const query = usePlan(planId);
  const { shown: plan, leaving, leave } = useLeavesOnceGone(query.data ?? undefined);
  const circle = usePlanCommunity(plan);
  // Answers and changes to a community's plan are told on its topic, those among friends to each.
  useCommunityTopic(circle.data);
  const c = plan?.community ? (circle.data ?? undefined) : undefined;
  useCommunitySubject(c);
  // The community's own refusal is worded as its page words it.
  if (plan?.community && (notRead(circle) || !circle.data))
    return <NotRead query={circle} namespace="community" />;
  if (!plan || (!leaving && notRead(query))) return <PlanMissing query={query} />;
  return <LoadedPlan plan={plan} community={c} go={leave} />;
}

function LoadedPlan({
  plan,
  community: c,
  go,
}: {
  plan: plans.Plan;
  /** Whose plan it is; friends without one. */
  community: community.Community | undefined;
  /** Leaves the page of a plan that is no longer theirs. */
  go(to: () => void): void;
}) {
  const { t, i18n } = useTranslation(["plans", "mobile", "community"]);
  const { colors } = useTheme();
  const emojiText = useEmojiText();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState<"report" | "cancel" | "history">();
  const close = () => setOpen(undefined);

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
  useJustMade(
    plan.id,
    (step) => say(PLANS_ANSWERS, "plan.created", {}, step),
    () => next({ plan: planSubject(plan) }),
  );

  const back = c ? `/g/${c.handle}/events` : BELONGED.plan.list;
  const remove = useWrite({
    scope: `plan-${plan.id}`,
    namespace: "plans",
    once: true,
    send: (account, planId: string) =>
      account.api.service(plans.PlanService).deletePlan({ planId }),
    done: () => {
      dropPlan(queryClient, plan.id, { deleted: true });
      queryClient.removeQueries({ queryKey: planKeys.plan(plan.id) });
      say(PLANS_ANSWERS, "plan.deleted");
      go(() => router.dismissTo(back));
    },
  });
  const leave = useMutation({
    mutationFn: () => asViewer((service) => service.leavePlan({ planId: plan.id })),
    onSuccess: (response) => {
      if (!response) return;
      say(PLANS_ANSWERS, "plan.left");
      dropPlan(queryClient, plan.id, { deleted: false });
      queryClient.removeQueries({ queryKey: planKeys.plan(plan.id) });
      go(() => router.dismissTo(BELONGED.plan.list));
    },
    onError: showPlanError,
  });

  const askFirst = (title: string, body: string, label: string, send: () => Promise<unknown>) =>
    void confirm({
      title: title,
      description: body,
      confirmLabel: label,
      danger: true,
      send,
    });
  const actions: SheetAction[] = [
    ...(runsPlan(plan) && !cancelled
      ? [
          {
            key: "edit",
            label: t("plans:plan.menu.edit"),
            icon: <Pencil size={20} color={colors.ink} />,
            onPress: () => router.push(`/plans/${plan.id}/edit`),
          },
        ]
      : []),
    ...(plan.time?.start.case && !cancelled
      ? [
          {
            key: "calendar",
            label: t("plans:plan.menu.calendar"),
            icon: <CalendarPlus size={20} color={colors.ink} />,
            onPress: () => void addToCalendar(plan),
          },
        ]
      : []),
    ...(c && can(c, community.Permission.MODERATE_CONTENT)
      ? [
          {
            key: "history",
            label: t("community:history.action"),
            icon: <History size={20} color={colors.ink} />,
            onPress: () => setOpen("history"),
          },
        ]
      : []),
    ...(iAmHost || (c && runsPlan(plan))
      ? []
      : [
          {
            key: "report",
            label: t("plans:plan.menu.report"),
            icon: <Flag size={20} color={colors.ink} />,
            onPress: () => setOpen("report"),
          },
        ]),
    // Nobody was put in a community's plan: whoever does not come answers so.
    ...(iAmHost || c
      ? []
      : [
          {
            key: "leave",
            label: t("plans:plan.menu.leave"),
            icon: <DoorOpen size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () =>
              askFirst(
                t("plans:plan.leaveTitle"),
                t("plans:plan.leaveBody"),
                t("plans:plan.leaveConfirm"),
                () => leave.mutateAsync(),
              ),
          },
        ]),
    ...(plan.myRights?.cancel
      ? [
          {
            key: "cancel",
            label: t("plans:plan.menu.cancel"),
            icon: <CircleX size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () => setOpen("cancel"),
          },
        ]
      : []),
    ...(plan.myRights?.delete
      ? [
          {
            key: "delete",
            label: t("plans:plan.menu.delete"),
            icon: <Trash2 size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () =>
              remove.ask(
                {
                  title: t("plans:plan.deleteTitle"),
                  description: t("plans:plan.deleteBody"),
                  confirmLabel: t("plans:plan.menu.delete"),
                  danger: true,
                },
                plan.id,
              ),
          },
        ]
      : []),
  ];

  const phase = planPhase(plan, zone);
  const cover = pictureUrl(plan.cover, 640);
  const subject = { type: common.SubjectType.PLAN, id: plan.id };
  // What the members have among themselves: nobody else sees who brings what and who owes whom.
  const among = !c || isMember(c);

  return (
    <Page
      testID="plan-screen"
      refresh={() =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) }),
          queryClient.invalidateQueries({ queryKey: planKeys.peopleLists(plan.id) }),
        ])
      }
    >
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
        {cover && (
          <Image
            testID="plan-cover"
            source={cover}
            contentFit="cover"
            accessible={false}
            style={{ width: "100%", aspectRatio: BANNER_FRAME.aspect, borderRadius: 16 }}
          />
        )}
        {c && (
          <Pressable
            testID="plan-community"
            accessibilityRole="link"
            onPress={() => router.push(`/g/${c.handle}`)}
            className="flex-row items-center gap-2 active:opacity-70"
          >
            <CommunityIcon community={c} size="sm" />
            <Text numberOfLines={1} className="flex-1 text-sm font-black text-brand">
              {emojiText(c.name, 14)}
            </Text>
          </Pressable>
        )}
        <View className="flex-row items-start gap-4">
          <PlanEmoji emoji={plan.emoji} day={planDay(plan.time, zone)} size="lg" />
          <View className="flex-1 gap-1.5">
            <Text testID="plan-title" className="text-2xl font-black leading-8 text-ink">
              {emojiText(plan.title, 24)}
            </Text>
            <View className="flex-row flex-wrap gap-1.5">
              {cancelled && <Chip tone="danger">{t("plans:plan.cancelled")}</Chip>}
              {!cancelled && plan.over && <Chip tone="gray">{t("plans:plan.over")}</Chip>}
              {!cancelled && phase === "running" && (
                <Chip tone="lime">{t("plans:plan.running")}</Chip>
              )}
              {plan.myCheckedInAt && <Chip tone="mint">{`✓ ${t("plans:checkIn.done")}`}</Chip>}
              {until && phase !== "running" && <Chip tone="lime">{until}</Chip>}
              {plan.pollId !== "" && (
                <Pressable
                  testID="plan-from-poll"
                  accessibilityRole="link"
                  hitSlop={8}
                  onPress={() => router.push(`/plans/polls/${plan.pollId}`)}
                  className="active:opacity-70"
                >
                  <Chip tone="sky">{t("plans:plan.fromPoll")}</Chip>
                </Pressable>
              )}
            </View>
          </View>
        </View>
        {cancelled && (
          <Notice tone="danger">
            {[
              t("plans:plan.cancelledBanner", {
                date: cancelledAt
                  ? formatDay(ymd(cancelledAt, zone), i18n.language, todayYmd(zone))
                  : "",
              }),
              plan.cancelReason && quoted(i18n.language, plan.cancelReason),
            ]
              .filter(Boolean)
              .join("\n")}
          </Notice>
        )}
        <PlanFact icon={<CalendarClock size={20} color={INK_ON_BRIGHT} />} box="bg-sun">
          <Text testID="plan-time" className="font-bold text-ink">
            {planTimeText(i18n, plan.time, zone)}
          </Text>
        </PlanFact>
        {plan.online && (
          <PlanFact icon={<Video size={20} color={INK_ON_BRIGHT} />} box="bg-sky">
            <Text className="font-bold text-ink">{t("plans:plan.online")}</Text>
            {/^https?:\/\//.test(plan.onlineUrl) ? (
              <Pressable
                testID="plan-online-url"
                accessibilityRole="link"
                hitSlop={8}
                onPress={() => void WebBrowser.openBrowserAsync(plan.onlineUrl)}
              >
                <Text className="text-sm font-bold text-brand">{plan.onlineUrl}</Text>
              </Pressable>
            ) : (
              <Text className="text-sm text-ink-soft">
                {t(
                  c && plan.myRsvp !== plans.Rsvp.GOING
                    ? "plans:plan.onlineUrlHint"
                    : "plans:plan.noOnlineUrl",
                )}
              </Text>
            )}
          </PlanFact>
        )}
        {plan.place?.name ? (
          <PlanFact icon={<MapPin size={20} color={INK_ON_BRIGHT} />} box="bg-sky">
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
            {plan.place.location ? <PlaceMap location={plan.place.location} /> : null}
          </PlanFact>
        ) : null}
        {!cancelled && !plan.over && plan.time?.start.case && reminders.length > 0 && (
          <PlanFact icon={<BellRing size={20} color={INK_ON_BRIGHT} />} box="bg-pink">
            <Text testID="plan-reminders" className="text-sm font-bold text-ink-soft">
              {reminders.join(" · ")}
            </Text>
          </PlanFact>
        )}
        {plan.description ? (
          <Text className="leading-6 text-ink">{emojiText(plan.description, 16)}</Text>
        ) : null}
        <TextLinkCard text={plan.description} preview={plan.linkPreview} />
        {host?.user && (
          <View testID="plan-host" className="flex-row items-center gap-2">
            <UserFace user={host.user} size="sm" />
            <Text className="text-sm text-ink-soft">{t("plans:people.host")}</Text>
            <UserName user={host.user} size="sm" className="font-bold text-ink" />
          </View>
        )}
        <View className="min-h-[48px]">
          <ReactionBar subject={subject} testID="plan" />
        </View>
      </Card>

      <ActionTiles
        offers={planOffers(plan, c, { surface: "page", client: "app" })}
        about={plan.title}
        runs={runs}
      />
      <RsvpCard plan={plan} community={c} />
      <CheckIn plan={plan} community={c} />
      {c ? plan.myRights?.seePeople && <Answered plan={plan} /> : <Participants plan={plan} />}

      <Section title={t("mobile:plans.together")}>
        {among && (
          <Row
            testID="plan-checklist"
            leading={<RowIcon icon={<Backpack size={18} color={INK_ON_BRIGHT} />} box="bg-lime" />}
            title={t("plans:checklist.title")}
            note={
              plan.checklist.length === 0
                ? t("mobile:plans.checklistNone")
                : openItems > 0
                  ? t("mobile:plans.checklistLeft", { count: openItems })
                  : t("mobile:plans.checklistDone")
            }
            onPress={() => router.push(`/plans/${plan.id}/checklist`)}
          />
        )}
        {among && (
          <Row
            testID="plan-split"
            leading={<RowIcon icon={<Receipt size={18} color={INK_ON_BRIGHT} />} box="bg-sun" />}
            title={t("plans:split.title")}
            note={
              plan.expenseCount > 0
                ? t("mobile:plans.expenseCount", { count: plan.expenseCount })
                : t("plans:split.empty")
            }
            onPress={() => router.push(`/plans/${plan.id}/split`)}
          />
        )}
        <Row
          testID="plan-comments"
          leading={
            <RowIcon icon={<MessageCircle size={18} color={INK_ON_BRIGHT} />} box="bg-sky" />
          }
          title={t("comments:title")}
          note={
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
        subject={open === "report" ? subject : null}
        label={plan.title}
        onClose={close}
      />
      {open === "cancel" && <CancelDialog planId={plan.id} onClose={close} />}
      {open === "history" && (
        <HistorySheet content={{ case: "planId", value: plan.id }} onClose={close} />
      )}
    </Page>
  );
}

/** Calls a plan off, with a word to those invited when there is one. Mounted for one question. */
function CancelDialog({ planId, onClose }: { planId: string; onClose(): void }) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const cancel = useWrite({
    scope: `plan-${planId}`,
    namespace: "plans",
    once: true,
    send: (account, reason: string) =>
      answerPlan(
        queryClient,
        planId,
        account.api.service(plans.PlanService).cancelPlan({ planId, reason }),
      ),
    done: () => {
      onClose();
      say(PLANS_ANSWERS, "plan.cancelledToast");
    },
  });
  const form = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await cancel.send(value.reason.trim());
      } catch (error) {
        showRefusal(formApi, error, { REASON_TOO_LONG: "reason" }, "plans");
      }
    },
  });
  const { submitting, blocked } = useSubmitting(form);
  return (
    <ConfirmDialog
      open
      testID="plan-cancel"
      onOpenChange={(open) => !open && onClose()}
      title={t("plan.cancelTitle")}
      description={t("plan.cancelBody")}
      confirmLabel={t("plan.cancelConfirm")}
      danger
      loading={submitting}
      confirmDisabled={blocked}
      onConfirm={() => void submitForm(form)}
    >
      <form.AppField name="reason" validators={{ onChange: cancelReasonRule }}>
        {(field) => (
          <field.TextField
            namespace="plans"
            testID="plan-cancel-reason"
            label={t("plan.cancelReason")}
            placeholder={t("plan.cancelReasonPlaceholder")}
            maxLength={CANCEL_REASON_MAX}
          />
        )}
      </form.AppField>
    </ConfirmDialog>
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
function PlanFact({ icon, box, children }: { icon: ReactNode; box: string; children: ReactNode }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className={`size-9 items-center justify-center rounded-xl ${box}`}>{icon}</View>
      <View className="flex-1 self-center">{children}</View>
    </View>
  );
}
