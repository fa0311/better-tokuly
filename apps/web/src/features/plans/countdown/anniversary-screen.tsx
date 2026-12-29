import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { plans } from "@tokuly/api";
import { anniversaryEmoji, anniversaryTitle, inDaysText, milestoneEmoji } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import {
  ANNIVERSARY_TITLE_MAX,
  anniversaryTitleRule,
  STARTED_DAY_FIELD_OF_REASON,
  startedDayRule,
} from "@tokuly/core/plans/rules";
import { profileKeys } from "@tokuly/core/profile";
import { Check, HeartCrack, Sparkles, X } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { UnsavedForms, useLeaveForms, useUnsavedForm } from "#/components/leave-guard";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { EmojiPicker } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { anniversaryClient, keys, useAnniversaries } from "../api";
import { formatDay, todayYmd } from "../dates";
import { localized } from "./model";
import { markMomentSeen, momentSeen, TodayMoment } from "./today-moment";

/** `/plans/anniversaries/<id>`: a "days since" counter of two people, its milestones and its settings — or the invitation to one. */
export function AnniversaryScreen({ anniversaryId }: { anniversaryId: string }) {
  const { t } = useTranslation("plans");
  const anniversaries = useAnniversaries();
  const anniversary = anniversaries.data?.find((item) => item.id === anniversaryId);

  if (notRead(anniversaries) || !anniversary)
    return (
      <Page title={t("anniv.title")} back="/plans">
        <NotRead
          query={anniversaries}
          namespace="plans"
          loading={<Skeleton className="h-72 rounded-card" />}
          gone={
            <Link
              to="/plans"
              search={{ tab: "moments" }}
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("plan.backToPlans")}
            </Link>
          }
        />
      </Page>
    );
  return (
    <UnsavedForms key={anniversary.id}>
      <LoadedAnniversary anniversary={anniversary} />
    </UnsavedForms>
  );
}

function LoadedAnniversary({ anniversary }: { anniversary: plans.Anniversary }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const me = useMe();
  const navigate = useNavigate();
  const leaveForms = useLeaveForms();
  const queryClient = useQueryClient();
  const [ending, setEnding] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const myId = me?.user?.id ?? "";

  const couple = anniversary.kind === plans.AnniversaryKind.COUPLE;
  const pending = anniversary.status === plans.AnniversaryStatus.PENDING;
  const today = anniversary.upcoming.find((milestone) => milestone.daysLeft === 0);
  const todayLabel = localized(today?.label, i18n.language);
  useEffect(() => {
    if (today && myId && !momentSeen(myId, anniversary.id, today.date)) {
      markMomentSeen(myId, anniversary.id, today.date);
      setCelebrating(true);
    }
  }, [today, myId, anniversary.id]);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: keys.anniversaries });
    void queryClient.invalidateQueries({ queryKey: keys.calendars });
    void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "plans" }));
  const update = useMutation({
    mutationFn: (change: {
      startDate?: string;
      countStartDay?: boolean;
      title?: string;
      emoji?: string;
      showOnProfile?: boolean;
    }) => anniversaryClient().updateAnniversary({ anniversaryId: anniversary.id, ...change }),
    onSuccess: (response) => {
      queryClient.setQueryData<plans.Anniversary[]>(keys.anniversaries, (list) =>
        list?.map((item) =>
          item.id === anniversary.id && response.anniversary ? response.anniversary : item,
        ),
      );
      refresh();
    },
  });
  /** A change of one tap, whose refusal is a toast; the forms say their own. */
  const change = (what: Parameters<typeof update.mutate>[0]) => update.mutate(what, { onError });
  const respond = useMutation({
    mutationFn: (accept: boolean) =>
      anniversaryClient().respondCoupleInvite({ anniversaryId: anniversary.id, accept }),
    onSuccess: (_response, accept) => {
      refresh();
      if (accept) say(PLANS_ANSWERS, "anniv.accepted");
      else void leaveForms(() => navigate({ to: "/plans", search: { tab: "moments" } }));
    },
    onError,
  });
  const end = useMutation({
    mutationFn: () => anniversaryClient().endAnniversary({ anniversaryId: anniversary.id }),
    onSuccess: () => {
      queryClient.setQueryData<plans.Anniversary[]>(keys.anniversaries, (list) =>
        list?.filter((item) => item.id !== anniversary.id),
      );
      refresh();
      say(PLANS_ANSWERS, pending ? "anniv.withdrawn" : "anniv.ended");
      void leaveForms(() => navigate({ to: "/plans", search: { tab: "moments" } }));
    },
    onError,
  });

  const name = nameOf({ user: anniversary.partner });
  return (
    <Page title={anniversaryTitle(i18n, anniversary)} back="/plans">
      <div
        className={cn(
          "sticker-lg flex animate-pop-in flex-col items-center rounded-[2rem] px-6 py-9 text-center",
          pending ? "bg-surface" : couple ? "bg-pink text-white" : "bg-sky text-[#17122b]",
        )}
        data-testid="anniversary-hero"
      >
        <div className="flex items-center">
          <Avatar user={me?.user} size="lg" outlined className="z-10" />
          <span className="-mx-2 z-20 text-4xl" aria-hidden>
            {anniversaryEmoji(anniversary)}
          </span>
          <Avatar user={anniversary.partner} size="lg" outlined />
        </div>
        <Heading className="mt-4">{t("anniv.with", { name })}</Heading>
        {pending ? (
          <p className="mt-3 max-w-xs font-bold text-ink-soft">
            {anniversary.invitedByMe
              ? t("anniv.waitingBody", { name })
              : t("anniv.inviteBody", { name })}
          </p>
        ) : (
          <>
            <p className="mt-3 flex items-baseline gap-2 font-black">
              <span className="text-8xl leading-none tabular-nums">{anniversary.days}</span>
              <span className="text-xl">
                {t(anniversary.countStartDay ? "anniv.dayNth" : "anniv.daysUnit", {
                  count: anniversary.days,
                })}
              </span>
            </p>
            <p className="mt-3 font-bold opacity-80">
              {t("anniv.since", { date: formatDay(anniversary.startDate, i18n.language) })}
            </p>
            {today && (
              <Button
                variant="secondary"
                className="mt-5"
                icon={<Sparkles className="size-4" />}
                onClick={() => setCelebrating(true)}
              >
                {todayLabel}
              </Button>
            )}
          </>
        )}
      </div>

      {pending ? (
        <div className="mt-6 flex flex-col gap-2.5">
          {!anniversary.invitedByMe && (
            <Button
              variant="lime"
              size="lg"
              block
              icon={<Check className="size-5" />}
              loading={respond.isPending && respond.variables === true}
              onClick={() => respond.mutate(true)}
            >
              {t("anniv.accept")}
            </Button>
          )}
          {anniversary.invitedByMe ? (
            <Button
              variant="secondary"
              block
              icon={<X className="size-4" />}
              loading={end.isPending}
              onClick={() => end.mutate()}
            >
              {t("anniv.withdraw")}
            </Button>
          ) : (
            <Button
              variant="ghost"
              block
              loading={respond.isPending && respond.variables === false}
              onClick={() => respond.mutate(false)}
            >
              {t("anniv.decline")}
            </Button>
          )}
        </div>
      ) : (
        <>
          {anniversary.upcoming.length > 0 && (
            <section className="mt-6">
              <Heading level={3} oneLine className="mb-2 px-1">
                {t("anniv.milestones")}
              </Heading>
              <ul className="rounded-card bg-surface p-1.5">
                {anniversary.upcoming.map((milestone) => (
                  <li key={`${milestone.kind}-${milestone.number}`}>
                    <Row
                      data-testid="milestone"
                      leading={
                        <span className="text-2xl" aria-hidden>
                          {milestoneEmoji(milestone)}
                        </span>
                      }
                      title={localized(milestone.label, i18n.language)}
                      note={formatDay(milestone.date, i18n.language)}
                      trailing={
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-3 py-1 text-sm font-black",
                            milestone.daysLeft === 0
                              ? "bg-lime text-[#17122b]"
                              : "bg-surface-2 text-ink-soft",
                          )}
                        >
                          {inDaysText(i18n, milestone.daysLeft)}
                        </span>
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-6">
            <Heading level={3} oneLine className="mb-2 px-1">
              {t("anniv.settings")}
            </Heading>
            <div className="flex flex-col gap-3 rounded-card bg-surface p-4">
              <TitleForm
                anniversary={anniversary}
                onSave={(title) => update.mutateAsync({ title })}
                icon={
                  <EmojiPicker
                    onPick={(emoji) => change({ emoji })}
                    trigger={
                      <button
                        type="button"
                        aria-label={t("plan.form.emoji")}
                        className="pressable sticker grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-2xl"
                      >
                        {anniversaryEmoji(anniversary)}
                      </button>
                    }
                  />
                }
              />
              <StartDateForm
                saved={anniversary.startDate}
                onSave={(startDate) => update.mutateAsync({ startDate })}
              />
              <div className="flex flex-col gap-2">
                <p className="px-1 text-sm font-bold text-ink-soft">{t("anniv.countStyle")}</p>
                <ChoiceChips
                  label={t("anniv.countStyle")}
                  value={anniversary.countStartDay ? "nth" : "since"}
                  onChange={(style) => change({ countStartDay: style === "nth" })}
                  options={[
                    { value: "nth", label: t("anniv.countNth") },
                    { value: "since", label: t("anniv.countSince") },
                  ]}
                />
              </div>
              {couple && (
                <SwitchRow
                  label={t("anniv.showOnProfile")}
                  hint={
                    anniversary.showOnProfile && !anniversary.partnerShowsOnProfile
                      ? t("anniv.showOnProfileWaiting", { name })
                      : t("anniv.showOnProfileHint")
                  }
                  checked={anniversary.showOnProfile}
                  disabled={update.isPending}
                  onChange={(showOnProfile) => change({ showOnProfile })}
                />
              )}
              <p className="px-1 text-xs text-ink-faint">{t("anniv.sharedHint", { name })}</p>
            </div>
          </section>

          <Button
            variant="ghost"
            block
            className="mt-6 text-danger"
            icon={<HeartCrack className="size-4" />}
            onClick={() => setEnding(true)}
          >
            {t("anniv.end")}
          </Button>
        </>
      )}

      <ConfirmDialog
        open={ending}
        onOpenChange={setEnding}
        title={t("anniv.endTitle")}
        description={t("anniv.endBody", { name })}
        confirmLabel={t("anniv.end")}
        danger
        loading={end.isPending}
        onConfirm={() => end.mutate()}
      />
      <TodayMoment
        open={celebrating}
        onOpenChange={setCelebrating}
        emoji={anniversaryEmoji(anniversary)}
        kicker={t("anniv.momentKicker", { name })}
        title={todayLabel}
        detail={t("anniv.momentDetail", { count: anniversary.days, days: anniversary.days })}
      />
    </Page>
  );
}

/** The name of the counter, with its emoji (`icon`) before it; empty for the one it has by itself. */
function TitleForm({
  anniversary,
  icon,
  onSave,
}: {
  anniversary: plans.Anniversary;
  icon: ReactNode;
  onSave(title: string): Promise<unknown>;
}) {
  const { t, i18n } = useTranslation("plans");
  const form = useAppForm({
    defaultValues: { title: anniversary.title },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onSave(value.title.trim());
        say(PLANS_ANSWERS, "anniv.saved");
      } catch (error) {
        showRefusal(formApi, error, { TITLE_TOO_LONG: "title" }, "plans");
      }
    },
  });
  const changed = useStore(form.store, (state) => state.values.title.trim() !== anniversary.title);
  useUnsavedForm(changed);
  return (
    <form.AppForm>
      <form.Form>
        <FieldRow className="flex items-end gap-2">
          {icon}
          <form.AppField name="title" validators={{ onChange: anniversaryTitleRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="plans"
                label={t("anniv.name")}
                placeholder={anniversaryTitle(i18n, { ...anniversary, title: "" })}
                maxLength={ANNIVERSARY_TITLE_MAX}
              />
            )}
          </form.AppField>
          {changed && (
            <form.SubmitButton variant="secondary" className="h-12 shrink-0">
              {t("plan.save")}
            </form.SubmitButton>
          )}
        </FieldRow>
      </form.Form>
    </form.AppForm>
  );
}

/** The day the counter counts from. */
function StartDateForm({
  saved,
  onSave,
}: {
  saved: string;
  onSave(startDate: string): Promise<unknown>;
}) {
  const { t } = useTranslation("plans");
  const form = useAppForm({
    defaultValues: { startDate: saved },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onSave(value.startDate);
        say(PLANS_ANSWERS, "anniv.saved");
      } catch (error) {
        showRefusal(formApi, error, STARTED_DAY_FIELD_OF_REASON, "plans");
      }
    },
  });
  const changed = useStore(form.store, (state) => state.values.startDate !== saved);
  useUnsavedForm(changed);
  return (
    <form.AppForm>
      <form.Form>
        <FieldRow className="flex items-end gap-2">
          <form.AppField
            name="startDate"
            validators={{ onChange: startedDayRule(todayYmd(), true) }}
          >
            {(field) => (
              <field.TextField
                type="date"
                className="min-w-0 flex-1"
                namespace="plans"
                label={t("anniv.startDate")}
                max={todayYmd()}
              />
            )}
          </form.AppField>
          {changed && (
            <form.SubmitButton variant="secondary" className="h-12 shrink-0">
              {t("plan.save")}
            </form.SubmitButton>
          )}
        </FieldRow>
      </form.Form>
    </form.AppForm>
  );
}
