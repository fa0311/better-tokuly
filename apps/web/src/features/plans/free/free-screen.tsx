import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { plans, toMillis } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { quoted } from "@tokuly/core/format";
import {
  freeBadge,
  freeExpiry,
  freeUntil,
  freeWhen,
  hasFreeEnded,
  isFreeRunning,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { BellPlus, BellRing, CalendarPlus, MapPin, MessageCircle, Pencil, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserName, useNameOf } from "#/components/identity";
import { PeoplePickerDialog } from "#/components/people-picker";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { openDirectChat } from "#/features/chat";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { say } from "#/lib/say";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { answerFreeStatus, freeClient, keys, useFreeAnswers, useFreeBoard } from "../api";
import { planTimeZone } from "../dates";
import { type PlanDraft, setPlanDraft } from "../draft";
import { AvatarStack } from "../parts";
import { useAnswerFree, useFreeAlerts } from "./answer";
import { PulseFace } from "./free-strip";
import { FreeFriendSheet } from "./friend-sheet";
import { SetFreeSheet } from "./set-free-sheet";

/** `/plans/free`: the person's own status with its answers, and every friend who is free. */
export function FreeScreen() {
  const { t } = useTranslation("plans");
  const now = useNow(15_000);
  const board = useFreeBoard();
  const [setting, setSetting] = useState(false);
  const mine =
    board.data?.mine && !hasFreeEnded(board.data.mine, now) ? board.data.mine : undefined;
  const statuses = (board.data?.statuses ?? []).filter(
    (status) => status.user && !hasFreeEnded(status, now),
  );

  // Both columns are of this one read: it is said once.
  if (board.paging.isLoadingError)
    return (
      <Page title={t("free.title")} back="/plans" wide>
        <NotRead query={board.paging} namespace="plans" />
      </Page>
    );
  return (
    <Page title={t("free.title")} back="/plans" wide>
      {/* On a phone the alerts come last: their list is read apart, and its length moves nothing. */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr]">
        <div className="flex flex-col gap-6">
          {notRead(board.paging) ? (
            <NotRead
              query={board.paging}
              loading={
                <Card className="flex flex-col items-center gap-3 py-8 text-center" aria-busy>
                  <Skeleton className="size-[3.75rem]" />
                  <Skeleton className="text-xl font-black">{t("free.cta.title")}</Skeleton>
                  <Skeleton className="max-w-xs text-sm font-bold">{t("free.cta.body")}</Skeleton>
                  <Skeleton className="h-14 w-40 rounded-full" />
                </Card>
              }
            />
          ) : (
            <MyStatus status={mine} now={now} onEdit={() => setSetting(true)} />
          )}
          {mine && <Answers />}
        </div>
        <section className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Heading level={3} oneLine className="mb-2 px-1">
            {/* Its place is known with the person's own status above it, of the same read. */}
            {notRead(board.paging) ? (
              <Skeleton>{t("free.friendsTitle")}</Skeleton>
            ) : (
              t("free.friendsTitle")
            )}
          </Heading>
          {notRead(board.paging) ? (
            <NotRead
              query={board.paging}
              loading={
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-24 rounded-card" />
                  <Skeleton className="h-24 rounded-card" />
                </div>
              }
            />
          ) : statuses.length === 0 ? (
            <Card className="p-0">
              <Nothing of="freeFriends" />
            </Card>
          ) : (
            <>
              <FriendList statuses={statuses} now={now} />
              <LoadMore query={board.paging} />
            </>
          )}
        </section>
        {/* Their place is known with the length of what is above them. */}
        <div className={board.paging.isPending ? "invisible" : undefined}>
          <Alerts />
        </div>
      </div>
      <SetFreeSheet open={setting} onOpenChange={setSetting} current={mine} />
    </Page>
  );
}

function MyStatus({
  status,
  now,
  onEdit,
}: {
  status: plans.FreeStatus | undefined;
  now: number;
  onEdit(): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const me = useMe();
  const queryClient = useQueryClient();
  const end = useMutation({
    mutationFn: () =>
      answerFreeStatus(queryClient, freeClient().clearFreeStatus({}), () => undefined),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.free });
      say(PLANS_ANSWERS, "free.ended");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "plans" })),
  });

  if (!status) {
    return (
      <Card className="flex flex-col items-center gap-3 bg-brand-soft py-8 text-center">
        <span className="animate-float text-6xl">🛋️</span>
        <p className="text-xl font-black">{t("free.cta.title")}</p>
        <p className="max-w-xs text-sm font-bold text-ink-soft">{t("free.cta.body")}</p>
        <Button variant="lime" size="lg" onClick={onEdit}>
          {t("free.cta.action")}
        </Button>
      </Card>
    );
  }

  const audience =
    status.audience === plans.FreeAudience.BEST_FRIENDS
      ? t("audience:who.bestFriends.label")
      : status.audience === plans.FreeAudience.CHOSEN
        ? t("free.audience.chosenCount", { count: status.chosen.length })
        : t("audience:who.friends.label");
  return (
    <Card className="bg-lime text-[#17122b]" data-testid="my-free-status">
      <div className="flex items-center gap-4">
        <PulseFace user={me?.user} live={isFreeRunning(status, now)} />
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-black">
            {isFreeRunning(status, now) ? t("free.mine.now") : t("free.mine.soon")}
          </p>
          <p className="font-bold">{freeWhen(i18n, status, planTimeZone(), now)}</p>
        </div>
      </div>
      {status.note && (
        <p className="mt-3 rounded-2xl border-2 border-[#17122b] bg-white/70 px-4 py-2.5 font-bold">
          {quoted(i18n.language, status.note)}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-bold">
        <span className="rounded-full bg-[#17122b]/10 px-3 py-1">👀 {audience}</span>
        {status.audience === plans.FreeAudience.CHOSEN && <AvatarStack users={status.chosen} />}
        {status.areaName && (
          <span className="flex items-center gap-1 rounded-full bg-[#17122b]/10 px-3 py-1">
            <MapPin className="size-4" />
            {status.areaName}
          </span>
        )}
      </div>
      <p className="mt-3 text-sm font-black">⏳ {freeExpiry(i18n, status, now)}</p>
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" size="sm" icon={<Pencil className="size-4" />} onClick={onEdit}>
          {t("free.mine.edit")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-[#17122b] hover:bg-[#17122b]/10"
          loading={end.isPending}
          onClick={() => end.mutate()}
        >
          {t("free.mine.end")}
        </Button>
      </div>
    </Card>
  );
}

/** Who answered "あそぼ！" to the person's status. */
function Answers() {
  const { t, i18n } = useTranslation("plans");
  const navigate = useNavigate();
  const now = useNow();
  const answers = useFreeAnswers();
  const planWith = (userId: string) => {
    setPlanDraft({ inviteeIds: [userId] });
    void navigate({ to: "/plans/new" });
  };

  return (
    <section>
      <Heading level={3} oneLine className="mb-2 px-1">
        {t("free.answers.title")}
      </Heading>
      {notRead(answers.paging) ? (
        <NotRead query={answers.paging} loading={<Skeleton className="h-16" />} />
      ) : answers.data?.length ? (
        <ul className="flex flex-col gap-2">
          {answers.data.map((answer) => (
            <li key={answer.user?.id} className="animate-pop-in rounded-card bg-surface p-3">
              <div className="flex items-center gap-3">
                <Avatar user={answer.user} outlined />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-black">
                    <UserName user={answer.user} link={false} />{" "}
                    <span className="text-pink">{t("free.asobo")}</span>
                  </p>
                  <p className="truncate text-sm text-ink-soft">
                    {answer.message || compactAge(i18n, toMillis(answer.createdAt), now)}
                  </p>
                </div>
                {messageTo(answer.user, answer.reach, "web") && (
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    aria-label={t("free.friend.chat")}
                    onClick={() => void openDirectChat(answer.user?.id ?? "")}
                  >
                    <MessageCircle className="size-4" />
                  </Button>
                )}
                <Button
                  size="icon-sm"
                  aria-label={t("free.friend.plan")}
                  onClick={() => planWith(answer.user?.id ?? "")}
                >
                  <CalendarPlus className="size-4" />
                </Button>
              </div>
            </li>
          ))}
          <LoadMore query={answers.paging} />
        </ul>
      ) : (
        <p className="rounded-card border-2 border-dashed border-line px-4 py-5 text-center text-sm font-bold text-ink-soft">
          {t("free.answers.empty")}
        </p>
      )}
    </section>
  );
}

function FriendList({ statuses, now }: { statuses: plans.FreeStatus[]; now: number }) {
  const { t, i18n } = useTranslation("plans");
  const answer = useAnswerFree();
  const [opened, setOpened] = useState<{ userId: string; draft?: PlanDraft }>();
  const openedStatus = opened && statuses.find((status) => status.user?.id === opened.userId);

  return (
    <>
      <ul className="flex flex-col gap-3">
        {statuses.map((status) => {
          const userId = status.user?.id ?? "";
          return (
            <li key={userId}>
              <Row
                card
                // On the narrowest phones the words need the whole width: the button goes under them.
                className="max-[359px]:flex-wrap max-[359px]:pb-4"
                data-testid="free-friend"
                onClick={() => setOpened({ userId })}
                leading={<PulseFace user={status.user} live={isFreeRunning(status, now)} />}
                title={<UserName user={status.user} link={false} />}
                below={
                  <>
                    <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      <Chip
                        className={cn(
                          "whitespace-nowrap",
                          isFreeRunning(status, now) && "bg-lime text-[#17122b]",
                        )}
                      >
                        {freeBadge(i18n, status, planTimeZone(), now)}
                      </Chip>
                      <span className="text-xs font-bold text-ink-soft">
                        {freeUntil(i18n, status, planTimeZone(), now)}
                      </span>
                    </span>
                    {status.note && (
                      <span className="mt-1 block truncate text-sm font-bold">
                        {quoted(i18n.language, status.note)}
                      </span>
                    )}
                  </>
                }
              >
                <Button
                  variant={status.answeredByMe ? "secondary" : "lime"}
                  size="sm"
                  className="shrink-0 max-[359px]:mx-4"
                  onClick={() =>
                    status.answeredByMe
                      ? setOpened({ userId })
                      : answer.mutate(
                          { status },
                          {
                            onSuccess: (response) =>
                              setOpened({ userId, draft: response.planDraft }),
                          },
                        )
                  }
                >
                  {status.answeredByMe ? `✓ ${t("free.asoboSent")}` : t("free.asobo")}
                </Button>
              </Row>
            </li>
          );
        })}
      </ul>
      <FreeFriendSheet
        status={openedStatus}
        draft={opened?.draft}
        onOpenChange={(open) => !open && setOpened(undefined)}
      />
    </>
  );
}

/** "Tell me when they are free": the friends the person asked to hear about. */
function Alerts() {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const alerts = useFreeAlerts();
  const [picking, setPicking] = useState(false);

  return (
    <section>
      <Heading
        level={3}
        icon={<BellRing />}
        className="mb-2 px-1"
        action={
          <Button
            variant="ghost"
            size="sm"
            icon={<BellPlus className="size-4" />}
            disabled={!alerts.query.data}
            onClick={() => setPicking(true)}
          >
            {t("free.alerts.add")}
          </Button>
        }
      >
        {t("free.alerts.title")}
      </Heading>
      {notRead(alerts.query) ? (
        <NotRead
          query={alerts.query}
          namespace="plans"
          loading={<Skeleton className="h-14" />}
          compact
        />
      ) : alerts.users.length === 0 ? (
        <p className="px-1 text-sm text-ink-soft">{t("free.alerts.empty")}</p>
      ) : (
        <ul className="rounded-card bg-surface p-1.5">
          {alerts.users.map((user) => (
            <li key={user.id}>
              <Row leading={<Avatar user={user} size="sm" />} title={nameOf({ user })}>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("free.alerts.remove", { name: nameOf({ user }) })}
                  onClick={() => alerts.set.mutate({ userIds: [user.id], enabled: false })}
                >
                  <X className="size-4" />
                </Button>
              </Row>
            </li>
          ))}
        </ul>
      )}
      <PeoplePickerDialog
        open={picking}
        onOpenChange={setPicking}
        title={t("free.alerts.pickTitle")}
        description={t("free.alerts.pickLead")}
        taken={alerts.users.map((user) => user.id)}
        loading={alerts.set.isPending}
        onConfirm={(users) => {
          if (users.length === 0) return setPicking(false);
          alerts.set.mutate(
            { userIds: users.map((user) => user.id), enabled: true },
            { onSuccess: () => setPicking(false) },
          );
        }}
      />
    </section>
  );
}
