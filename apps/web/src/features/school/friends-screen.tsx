import { useQuery } from "@tanstack/react-query";
import { type common, errorReason, toMillis } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { formatMinute, rangeMark } from "@tokuly/core/format";
import { classStart, dayLabel, friendNow, schoolKeys, schoolQueries } from "@tokuly/core/school";
import { Copy, MessageCircle } from "lucide-react";
import { useState } from "react";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Block, Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { FilterChip } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SelectField } from "#/components/ui/select";
import { Tabs } from "#/components/ui/tabs";
import { openDirectChat } from "#/features/chat";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { timetableClient, useTerms } from "./api";
import { DayView } from "./day-view";
import { TimetableGrid } from "./grid";
import { RowsSkeleton, SchoolPage, SubjectPill } from "./parts";
import { CopyDialog } from "./term-dialogs";

export type FriendsTab = "timetables" | "free";

function useFriendTimetables() {
  return useQuery(schoolQueries.friendTimetables(timetableClient));
}

/** Friends who share their timetable (with what they are in right now), and the free periods shared with them. */
export function SchoolFriendsScreen({
  tab,
  onTabChange,
}: {
  tab: FriendsTab;
  onTabChange(tab: FriendsTab): void;
}) {
  const { t } = useTranslation("school");
  return (
    <SchoolPage back="/school/timetable" title={t("friends.title")}>
      <Tabs
        className="mb-4"
        value={tab}
        onChange={onTabChange}
        items={[
          { value: "timetables", label: t("friends.tabs.timetables") },
          { value: "free", label: t("friends.tabs.free") },
        ]}
      />
      {tab === "timetables" ? <FriendTimetables /> : <FreePeriods />}
    </SchoolPage>
  );
}

function FriendTimetables() {
  const { t, i18n } = useTranslation("school");
  const timetables = useFriendTimetables();
  const now = useNow(30_000);
  const today = useAccountToday();
  if (notRead(timetables))
    return (
      <NotRead
        query={timetables}
        namespace="school"
        loading={
          <Held>
            <RowsSkeleton />
          </Held>
        }
      />
    );
  const list = timetables.data;
  if (list.length === 0) return <Nothing of="friendsTimetables" />;
  return (
    <ul className="flex flex-col gap-2">
      {list.map((item) => {
        const shown = friendNow(item.now, now, today);
        const current = shown.kind === "current" ? shown.item : undefined;
        const next = shown.kind === "next" ? shown.item : undefined;
        return (
          <li key={item.user?.id}>
            <Row
              card
              link={{ to: "/school/timetable/$userId", params: { userId: item.user?.id ?? "" } }}
              leading={<Avatar user={item.user} outlined />}
              title={<UserName user={item.user} link={false} />}
              below={
                <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-soft">
                  {current ? (
                    <>
                      <span className="rounded-full bg-live px-2 py-0.5 text-[11px] font-black text-[#17122b]">
                        {t("now.current")}
                      </span>
                      <SubjectPill
                        subject={current.subject}
                        className="h-5 border px-1.5 text-[11px]"
                      />
                      <span>
                        {t("now.until", {
                          time: formatMinute(i18n.language, current.endMinute),
                        })}
                      </span>
                    </>
                  ) : next ? (
                    <>
                      <span>{t("now.next")}</span>
                      <SubjectPill
                        subject={next.subject}
                        className="h-5 border px-1.5 text-[11px]"
                      />
                      <span>{classStart(i18n.language, next)}</span>
                    </>
                  ) : (
                    <span>{t("friends.noClassNow")}</span>
                  )}
                </span>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}

/** 空きコマ: the caller's free periods of the coming week, each with the friends who are free then too. */
function FreePeriods() {
  const { t, i18n } = useTranslation("school");
  // Unread is quiet: who to compare with is a choice over the periods, which are read for everybody without
  // it.
  const sharing = useFriendTimetables();
  const [only, setOnly] = useVisitState<string[]>("free periods", []);
  const start = useAccountToday();
  const free = useQuery({
    queryKey: schoolKeys.free(start, only),
    queryFn: () =>
      timetableClient().findCommonFreePeriods({ startDate: start, days: 7, userIds: only }),
  });
  const people = (sharing.data ?? []).flatMap((item) => (item.user ? [item.user] : []));
  const periods = free.data?.periods ?? [];
  const dates = [...new Set(periods.map((period) => period.date))];

  return (
    <>
      <p className="mb-3 rounded-card bg-surface-2 px-4 py-3 text-sm text-ink-soft">
        {t("free.explain")}
      </p>
      {people.length > 0 && (
        <div className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
          <FilterChip active={only.length === 0} onClick={() => setOnly([])}>
            {t("free.everyone")}
          </FilterChip>
          {people.map((user) => {
            const on = only.includes(user.id);
            return (
              <FilterChip
                key={user.id}
                active={on}
                onClick={() =>
                  setOnly(on ? only.filter((id) => id !== user.id) : [...only, user.id])
                }
                className="pl-1.5"
              >
                <Avatar user={user} size="xs" />
                <UserName user={user} link={false} />
              </FilterChip>
            );
          })}
        </div>
      )}
      {notRead(free) ? (
        <NotRead
          query={free}
          namespace="school"
          loading={
            <Held>
              <RowsSkeleton />
            </Held>
          }
        />
      ) : periods.length === 0 ? (
        <EmptyState emoji="🗓️" title={t("free.empty")} body={t("free.emptyBody")} />
      ) : (
        dates.map((date) => (
          <Block
            className="mt-6 first:mt-0"
            key={date}
            title={
              date === start
                ? t("free.today", { date: dayLabel(date, i18n.language) })
                : dayLabel(date, i18n.language)
            }
          >
            <ul className="flex flex-col gap-1.5">
              {periods
                .filter((period) => period.date === date)
                .map((period) => (
                  <li
                    key={period.period}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-2.5",
                      period.freeFriends.length > 0 ? "sticker-sm bg-surface" : "bg-surface-2",
                    )}
                  >
                    <span className="flex w-[4.75rem] shrink-0 flex-col items-center text-center leading-tight">
                      <span className="font-black whitespace-nowrap">
                        {t("day.period", { period: period.period })}
                      </span>
                      <span className="text-[11px] font-bold whitespace-nowrap text-ink-faint">
                        {formatMinute(i18n.language, period.startMinute)}
                        {rangeMark(i18n.language)}
                        {formatMinute(i18n.language, period.endMinute)}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      {period.freeFriends.length === 0 ? (
                        <span className="text-sm font-bold text-ink-faint">{t("free.alone")}</span>
                      ) : (
                        <span className="flex flex-wrap gap-1.5">
                          {period.freeFriends.map((user) => (
                            <FreeFriend
                              key={user.id}
                              user={user}
                              reach={free.data?.reach[user.id]}
                            />
                          ))}
                        </span>
                      )}
                    </span>
                    {period.betweenClasses && (
                      <Chip className="shrink-0 bg-sun text-[#17122b]">{t("free.between")}</Chip>
                    )}
                  </li>
                ))}
            </ul>
          </Block>
        ))
      )}
      {(free.data?.notSharedUserIds.length ?? 0) > 0 && (
        <p className="mt-4 px-1 text-xs text-ink-faint">
          {t("free.notShared", { count: free.data?.notSharedUserIds.length })}
        </p>
      )}
    </>
  );
}

/** A friend's timetable as they share it: what they are in now, their day, the weekly grid, and copying it. */
export function FriendTimetableScreen({ userId }: { userId: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("school");
  const [termId, setTermId] = useState("");
  const [copying, setCopying] = useState(false);
  const now = useNow(30_000);
  const date = useAccountToday();
  const timetable = useQuery(schoolQueries.friendTimetable(timetableClient, userId, termId));
  // Unread is quiet: the timetable is whole without the face over it.
  const friend = useQuery({
    ...schoolQueries.friendTimetables(timetableClient),
    select: (list) => list.find((item) => item.user?.id === userId)?.user,
  });
  // Unread is quiet: it is an extra line; the day beside it says the same.
  const classNow = useQuery(schoolQueries.now(timetableClient, userId));
  const today = useQuery(schoolQueries.day(timetableClient, date, userId));
  const ownTerms = useTerms();
  const name = nameOf({ user: friend.data }) || t("friends.someone");

  const term = timetable.data?.term;
  // Kept to themselves, or no timetable yet: words of its own.
  if (errorReason(timetable.error) === "TIMETABLE_NOT_SHARED" || (timetable.data && !term))
    return (
      <SchoolPage back="/school/friends" title={t("friends.title")} wide>
        <EmptyState
          emoji="🙈"
          title={t("errors:TIMETABLE_NOT_SHARED")}
          body={t("friends.notSharedBody")}
        />
      </SchoolPage>
    );
  if (notRead(timetable) || !term)
    return (
      <SchoolPage back="/school/friends" title={name} wide>
        <NotRead query={timetable} namespace="school" loading={<Skeleton className="h-96" />} />
      </SchoolPage>
    );
  const terms = [term, ...timetable.data.otherTerms.filter((other) => other.id !== term.id)];
  const current =
    classNow.data?.current && toMillis(classNow.data.current.endsAt) > now
      ? classNow.data.current
      : undefined;

  return (
    <SchoolPage
      back="/school/friends"
      title={t("friends.timetableOf", { name })}
      wide
      actions={
        <Button
          size="sm"
          variant="lime"
          icon={<Copy className="size-4" />}
          onClick={() => setCopying(true)}
        >
          {t("copy.title")}
        </Button>
      }
    >
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-6">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {(friend.isLoading || classNow.isLoading) && <Held />}
            {friend.data && <Avatar user={friend.data} size="sm" />}
            {terms.length > 1 ? (
              <SelectField
                className="min-w-44 flex-1 sm:max-w-xs"
                value={term.id}
                onChange={setTermId}
                options={terms.map((item) => ({ value: item.id, label: item.name }))}
              />
            ) : (
              <Heading oneLine className="flex-1">
                {term.name}
              </Heading>
            )}
            {current && (
              <span className="flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                <span className="rounded-full bg-live px-2 py-0.5 text-[11px] font-black text-[#17122b]">
                  {t("now.current")}
                </span>
                <SubjectPill subject={current.subject} />
              </span>
            )}
          </div>
          <TimetableGrid layout={term.layout} entries={timetable.data.entries} />
        </div>
        <aside className="beside-lg mt-6 lg:mt-0">
          <Block
            className="mt-6 first:mt-0"
            title={t("friends.todayOf", { date: dayLabel(date, i18n.language) })}
          >
            {notRead(today) || !today.data ? (
              <NotRead
                query={today}
                namespace="school"
                loading={
                  <Held>
                    <Skeleton className="h-40" />
                  </Held>
                }
                compact
              />
            ) : (
              <DayView day={today.data} nowMs={now} />
            )}
          </Block>
        </aside>
      </div>
      {copying && (
        <CopyDialog
          open
          onOpenChange={() => setCopying(false)}
          friend={{ id: userId, displayName: name }}
          term={term}
          ownTerms={ownTerms.data ?? []}
        />
      )}
    </SchoolPage>
  );
}

const FREE_FRIEND =
  "flex h-8 max-w-full items-center gap-1.5 rounded-full bg-brand-soft pr-2.5 pl-1 text-sm font-bold";

/** A friend who is free in the same period; pressed, their conversation, where they take messages. */
function FreeFriend({
  user,
  reach,
}: {
  user: common.UserSummary;
  reach: common.PersonReach | undefined;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("school");
  const face = (
    <>
      <Avatar user={user} size="xs" />
      <span className="min-w-0 truncate">
        <UserName user={user} link={false} />
      </span>
    </>
  );
  if (!messageTo(user, reach, "web")) return <span className={FREE_FRIEND}>{face}</span>;
  return (
    <button
      type="button"
      onClick={() => void openDirectChat(user.id)}
      aria-label={t("free.message", { name: nameOf({ user }) })}
      className={FREE_FRIEND}
    >
      {face}
      <MessageCircle className="size-3.5 text-ink-soft" />
    </button>
  );
}
