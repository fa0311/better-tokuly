import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { dayLines, inDaysText } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { STARTED_DAY_FIELD_OF_REASON, startedDayRule } from "@tokuly/core/plans/rules";
import { formatterLocale } from "@tokuly/i18n/language";
import { ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserLink, UserName, useNameOf } from "#/components/identity";
import { PeoplePickerDialog } from "#/components/people-picker";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { Nothing } from "#/features/create/nothing";
import { useExams } from "#/features/school";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { anniversaryClient, keys, useAnniversaries, useBirthdays, useCountdowns } from "../api";
import { todayYmd } from "../dates";
import { DayLines } from "../days/day-lines";
import { SectionTitle } from "../parts";
import { CountdownDialog } from "./countdown-dialog";

/** The "あと◯日" tab: what is counted down to (countdowns, exams, anniversaries) in one list, and friends' birthdays. */
export function Moments({
  creating,
  onCreating: setCreating,
}: {
  /** The form of a new countdown is open: its button is in the page's header. */
  creating: boolean;
  onCreating(creating: boolean): void;
}) {
  const { t } = useTranslation("plans");
  const [starting, setStarting] = useState(false);

  return (
    <div className="flex flex-col gap-8">
      <section>
        <SectionTitle
          action={
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus className="size-4" />}
              onClick={() => setStarting(true)}
            >
              {t("anniv.newTitle")}
            </Button>
          }
        >
          {t("days.title")}
        </SectionTitle>
        <Days onCreate={() => setCreating(true)} />
      </section>

      <Birthdays />

      <CountdownDialog open={creating} onOpenChange={setCreating} />
      <StartCounterDialog open={starting} onOpenChange={setStarting} />
    </div>
  );
}

/** The one list. Each part is read by itself: one that failed says so under what the others gave. */
function Days({ onCreate }: { onCreate(): void }) {
  const { i18n } = useTranslation(["plans", "school"]);
  const nameOf = useNameOf();
  const myId = useMe()?.user?.id;
  const countdowns = useCountdowns();
  const exams = useExams();
  const anniversaries = useAnniversaries();
  const reads = [countdowns, exams, anniversaries];
  if (reads.some((read) => read.isLoading)) return <Skeleton className="h-52 rounded-card" />;
  const failed = reads.filter((read) => notRead(read));
  const lines = dayLines(
    { countdowns: countdowns.data, exams: exams.data, anniversaries: anniversaries.data },
    { i18n, today: todayYmd(), myId, nameOf: (user) => nameOf({ user }) },
  );
  return (
    <div className="flex flex-col gap-3">
      {lines.length > 0 && <DayLines lines={lines} testId="days" />}
      {failed.length > 0 ? (
        <NotRead query={failed} compact />
      ) : (
        lines.length === 0 && (
          <div className="rounded-card bg-surface">
            <Nothing of="countdowns" runs={{ countdown: onCreate }} />
          </div>
        )
      )}
    </div>
  );
}

function Birthdays() {
  const { t, i18n } = useTranslation("plans");
  const queryClient = useQueryClient();
  const birthdays = useBirthdays();
  const settings = useQuery({
    queryKey: keys.settings,
    queryFn: async () => (await anniversaryClient().getPlansSettings({})).settings,
  });
  const share = useMutation({
    mutationFn: (shareBirthday: boolean) =>
      anniversaryClient().updatePlansSettings({ shareBirthday }),
    onMutate: (shareBirthday) =>
      queryClient.setQueryData(keys.settings, (current: unknown) => ({
        ...(current as object),
        shareBirthday,
      })),
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "plans" }));
      void queryClient.invalidateQueries({ queryKey: keys.settings });
    },
  });
  const dayText = (month: number, day: number) =>
    new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
      month: "long",
      day: "numeric",
    }).format(new Date(2024, month - 1, day));

  return (
    <section>
      <SectionTitle>{t("birthday.title")}</SectionTitle>
      <div className="rounded-card bg-surface p-1.5">
        {notRead(birthdays) ? (
          <NotRead query={birthdays} loading={<Skeleton className="m-1.5 h-12" />} />
        ) : birthdays.data?.length ? (
          <ul>
            {birthdays.data.map((birthday) => (
              <li key={birthday.user?.id}>
                <UserLink
                  user={{ handle: birthday.user?.handle ?? "" }}
                  className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-surface-2"
                >
                  <Avatar user={birthday.user} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      <UserName user={birthday.user} link={false} />
                    </span>
                    <span className="block text-sm text-ink-soft">
                      🎂 {dayText(birthday.month, birthday.day)}
                    </span>
                  </span>
                  <span
                    className={
                      birthday.daysLeft === 0
                        ? "rounded-full bg-lime px-3 py-1 text-sm font-black text-[#17122b]"
                        : "text-sm font-bold text-ink-soft"
                    }
                  >
                    {birthday.daysLeft === 0
                      ? t("birthday.today")
                      : inDaysText(i18n, birthday.daysLeft)}
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-ink-faint" />
                </UserLink>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3 py-4 text-sm font-bold text-ink-soft">{t("birthday.empty")}</p>
        )}
        <div className="mt-1 border-t-2 border-line pt-1">
          {settings.isLoadingError ? (
            <NotRead query={settings} compact />
          ) : (
            <SwitchRow
              label={t("birthday.share")}
              hint={t("birthday.shareHint")}
              checked={settings.data?.shareBirthday ?? false}
              disabled={!settings.data}
              onChange={(checked) => share.mutate(checked)}
            />
          )}
        </div>
      </div>
    </section>
  );
}

/** Starts a "days since" counter with a friend, or invites one to a couple counter. */
function StartCounterDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState(false);
  const form = useAppForm({
    defaultValues: {
      kind: "friendship" as "friendship" | "couple",
      friend: undefined as common.UserSummary | undefined,
      startDate: "",
    },
    onSubmit: async ({ value, formApi }) => {
      const request = { userId: value.friend?.id ?? "", startDate: value.startDate };
      try {
        if (value.kind === "couple") await anniversaryClient().inviteCouple(request);
        else await anniversaryClient().startFriendshipCounter(request);
        void queryClient.invalidateQueries({ queryKey: keys.anniversaries });
        void queryClient.invalidateQueries({ queryKey: keys.calendars });
        onOpenChange(false);
        say(PLANS_ANSWERS, value.kind === "couple" ? "anniv.invited" : "anniv.started", {
          name: nameOf({ user: value.friend }),
        });
      } catch (error) {
        showRefusal(formApi, error, STARTED_DAY_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { kind, friend } = useStore(form.store, (state) => state.values);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("anniv.newTitle")}
        description={t("anniv.newLead")}
        cancelLabel={false}
        submitLabel={kind === "couple" ? t("anniv.sendInvite") : t("anniv.start")}
        submitProps={{ disabled: !friend }}
      >
        <ChoiceChips<"friendship" | "couple">
          label={t("anniv.kind")}
          value={kind}
          onChange={(next) => form.setFieldValue("kind", next)}
          options={[
            { value: "friendship", label: `🤝 ${t("anniv.friendship")}` },
            { value: "couple", label: `💞 ${t("anniv.couple")}` },
          ]}
        />
        <p className="-mt-2 px-1 text-sm text-ink-soft">
          {kind === "couple" ? t("anniv.coupleHint") : t("anniv.friendshipHint")}
        </p>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface px-3 py-2.5 text-left hover:border-ink-faint"
        >
          {friend ? (
            <Avatar user={friend} size="sm" />
          ) : (
            <span className="grid size-8 place-items-center rounded-[0.6rem] border-2 border-dashed border-ink-faint text-ink-faint">
              ?
            </span>
          )}
          <span className="min-w-0 flex-1 truncate font-bold">
            {friend ? <UserName user={friend} link={false} /> : t("anniv.pickFriend")}
          </span>
          <ChevronRight className="size-4 text-ink-faint" />
        </button>
        <form.AppField name="startDate" validators={{ onChange: startedDayRule(todayYmd()) }}>
          {(field) => (
            <field.TextField
              type="date"
              namespace="plans"
              label={t("anniv.startDate")}
              hint={kind === "couple" ? t("anniv.startHintCouple") : t("anniv.startHintFriend")}
              max={todayYmd()}
            />
          )}
        </form.AppField>
      </FormDialog>
      <PeoplePickerDialog
        open={picking}
        onOpenChange={setPicking}
        title={t("anniv.pickFriend")}
        initial={friend ? [friend] : []}
        single
        onConfirm={(users) => {
          form.setFieldValue("friend", users[0]);
          setPicking(false);
        }}
      />
    </form.AppForm>
  );
}
