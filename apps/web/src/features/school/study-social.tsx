import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type common, school, toMillis } from "@tokuly/api";
import { rankingDates } from "@tokuly/core/ranking";
import {
  addDays,
  lastCheerStillCounts,
  mondayOf,
  refreshSchool,
  schoolKeys,
  schoolQueries,
  studyTime,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { DoorOpen, Megaphone } from "lucide-react";
import { useState } from "react";
import { UserRow, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { RankingList } from "#/components/ui/ranking";
import { Section } from "#/components/ui/row";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { settingsClient, studyClient, toastError } from "./api";
import { Heatmap } from "./heatmap";
import { RowsSkeleton, SubjectPill } from "./parts";
import { isBreak, serverNow } from "./timer";

/** Sends "がんばれ！" to a friend who is studying. */
export function CheerButton({
  userId,
  name,
  size = "sm",
}: {
  userId: string;
  name: string;
  size?: "sm" | "md";
}) {
  const { t } = useTranslation("school");
  const [sent, setSent] = useState(false);
  const cheer = useMutation({
    mutationFn: () => studyClient().cheerStudy({ userId }),
    onSuccess: () => {
      setSent(true);
      say(SCHOOL_ANSWERS, "study.cheerSent", { name });
    },
    onError: (error) => {
      if (lastCheerStillCounts(error)) {
        setSent(true);
        say(SCHOOL_ANSWERS, "study.cheerTooSoon");
      } else toastError(error);
    },
  });
  return (
    <Button
      size={size}
      variant={sent ? "secondary" : "lime"}
      icon={<Megaphone className="size-4" />}
      loading={cheer.isPending}
      disabled={sent}
      onClick={() => cheer.mutate()}
      aria-label={t("study.cheerFor", { name })}
      labels={[t("study.cheered_"), t("study.cheer")]}
    >
      {sent ? t("study.cheered_") : t("study.cheer")}
    </Button>
  );
}

/** Friends who are studying right now, longest session first, each with a cheer button. */
export function StudyingFriends() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("school");
  const read = useQuery({
    queryKey: schoolKeys.studying,
    queryFn: async () => (await studyClient().listStudyingFriends({})).friends,
  });
  const now = useNow(30_000);
  if (notRead(read))
    return (
      <NotRead
        query={read}
        namespace="school"
        loading={
          <Held>
            <RowsSkeleton rows={2} />
          </Held>
        }
        compact
      />
    );
  const friends = read.data;
  if (friends.length === 0)
    return (
      <p className="rounded-card bg-surface-2 px-4 py-5 text-center text-sm font-bold text-ink-soft">
        {t("study.nobodyStudying")}
      </p>
    );
  return (
    <Section>
      <ul className="divide-y-2 divide-line">
        {friends.map((friend) => {
          const running = friend.state === school.SessionState.RUNNING && !isBreak(friend.phase);
          const seconds =
            friend.studiedSeconds +
            (running
              ? Math.max(0, Math.floor((serverNow(now) - toMillis(friend.serverTime)) / 1000))
              : 0);
          const name = nameOf({ user: friend.user });
          return (
            <li key={friend.sessionId}>
              <UserRow
                user={friend.user}
                hideHandle
                note={
                  <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-soft">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-black",
                        running ? "bg-brand text-on-brand" : "bg-sky text-[#17122b]",
                      )}
                    >
                      {running ? t("study.studying") : t("study.resting")}
                    </span>
                    {friend.subject && (
                      <SubjectPill
                        subject={friend.subject}
                        className="h-5 border px-1.5 text-[11px]"
                      />
                    )}
                    <span>{studyTime(seconds, i18n.language)}</span>
                  </span>
                }
              >
                {friend.roomId && (
                  <Link
                    to="/school/rooms/$roomId"
                    params={{ roomId: friend.roomId }}
                    aria-label={t("study.joinRoom", { title: friend.roomTitle })}
                    title={friend.roomTitle}
                    className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-surface-3"
                  >
                    <DoorOpen className="size-5" />
                  </Link>
                )}
                {friend.user && <CheerButton userId={friend.user.id} name={name} />}
              </UserRow>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/**
 * The week's ranking among friends who joined it. Only time the server
 * timed counts (the timer and study rooms); hand-logged time does not.
 */
export function Ranking() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  // No week picked means this one, so the list moves on with the date.
  const [picked, setPicked] = useState("");
  const today = useAccountToday();
  const [viewing, setViewing] = useState<common.UserSummary>();
  const week = useQuery({
    ...schoolQueries.ranking(studyClient, picked),
    placeholderData: keepPreviousData,
  });
  const { data } = week;
  const join = useMutation({
    mutationFn: () => settingsClient().updateSchoolSettings({ joinRanking: true }),
    onSuccess: () => {
      say(SCHOOL_ANSWERS, "ranking.joined");
      refreshSchool(queryClient, "settings", "study");
    },
    onError: toastError,
  });

  if (data && !data.joined) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card bg-surface-2 px-5 py-6 text-center">
        <span className="text-4xl">🏆</span>
        <p className="font-black">{t("ranking.joinTitle")}</p>
        <p className="max-w-xs text-sm text-ink-soft">{t("ranking.joinBody")}</p>
        <Button variant="lime" loading={join.isPending} onClick={() => join.mutate()}>
          {t("ranking.join")}
        </Button>
      </div>
    );
  }

  const thisMonday = mondayOf(today);
  const monday = picked || thisMonday;
  const go = (weeks: number) => {
    const next = addDays(monday, 7 * weeks);
    setPicked(next >= thisMonday ? "" : next);
  };
  const dates = t("common:ranking.dates", rankingDates(monday, addDays(monday, 6), i18n.language));
  return (
    <>
      <RankingList
        label={t("ranking.title")}
        read={week}
        namespace="school"
        entries={data?.entries.map(({ user, rank, me, seconds }) => ({
          user,
          rank,
          me,
          value: studyTime(seconds, i18n.language),
          ...(me
            ? {}
            : {
                onOpen: () => setViewing(user),
                opens: t("heatmap.of", { name: nameOf({ user }) }),
              }),
        }))}
        waiting={week.isPlaceholderData}
        dates={{
          text:
            monday === thisMonday
              ? t("common:ranking.datesOf", { period: t("common:ranking.periods.week"), dates })
              : dates,
          earlier: () => go(-1),
          later: monday === thisMonday ? undefined : () => go(1),
        }}
        empty={<p className="py-4 text-center text-sm text-ink-soft">{t("ranking.empty")}</p>}
        foot={t("ranking.rule")}
      />
      {viewing && (
        <Dialog
          open
          onOpenChange={(open) => !open && setViewing(undefined)}
          title={t("heatmap.of", { name: nameOf({ user: viewing }) })}
        >
          <Heatmap userId={viewing.id} />
        </Dialog>
      )}
    </>
  );
}
