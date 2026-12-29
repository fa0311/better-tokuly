import { Link } from "@tanstack/react-router";
import type { common, identity } from "@tokuly/api";
import { quoted } from "@tokuly/core/format";
import { freeClock, freeExpiry, freeWhen, hasFreeEnded, profileDayLines } from "@tokuly/core/plans";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { cn } from "#/lib/cn";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useFreeStatus } from "../api";
import { planTimeZone, todayYmd } from "../dates";
import { DayLines } from "../days/day-lines";
import { useAnswerFree } from "../free/answer";
import { FreeFriendSheet } from "../free/friend-sheet";

interface ProfilePlansProps {
  /** `Profile.cards` of the profile on show; cards of other domains are ignored. */
  cards: identity.ProfileCard[];
  /** Whose profile it is. */
  user: common.UserSummary;
  isSelf: boolean;
  className?: string;
}

/**
 * What this area adds to a profile: "ひま" while the person is free (with "あそぼ！" for their
 * friends), and あと◯日, the one card of what the person counts down to and chose to show: the
 * countdowns they pinned, their exams, a couple counter both partners show. Renders nothing when
 * there is none.
 */
export function ProfilePlans({ cards, user, isSelf, className }: ProfilePlansProps) {
  const { t, i18n } = useTranslation(["plans", "school"]);
  const myId = useMe()?.user?.id;
  const free = cards.find((card) => card.kind === "plans.free");
  const days = profileDayLines(cards, isSelf, { i18n, today: todayYmd(), myId });
  if (!free && days.length === 0) return null;

  return (
    <div className={cn("flex flex-col gap-3", className)} data-testid="profile-plans">
      {free && <FreeCard card={free} user={user} isSelf={isSelf} />}
      {days.length > 0 && (
        <section className="sticker rounded-card bg-surface pt-3">
          <Heading level={4} className="px-4">
            {t("plans:days.title")}
          </Heading>
          <DayLines lines={days} testId="profile-days" />
        </section>
      )}
    </div>
  );
}

/**
 * "ひま" on a profile. Whether it shows is decided by the card the profile
 * came with (its window) and by the person's status itself, asked for by
 * ID — never by whether they happen to be among the loaded list of friends.
 */
function FreeCard({
  card,
  user,
  isSelf,
}: {
  card: identity.ProfileCard;
  user: common.UserSummary;
  isSelf: boolean;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const now = useNow();
  const status = useFreeStatus(isSelf ? "" : user.id);
  const answer = useAnswerFree();
  const [open, setOpen] = useState(false);
  const [startsAt, endsAt] = [
    Date.parse(card.data.starts_at ?? ""),
    Date.parse(card.data.ends_at ?? ""),
  ];
  // The card says that the person is free; only this answer whether they still are.
  if (status.isLoading) return <Held />;
  // Over by the card's own clock, or ended early since the profile was read.
  if ((Number.isFinite(endsAt) && endsAt <= now) || status.data === null) return null;
  const live = status.data && !hasFreeEnded(status.data, now) ? status.data : undefined;
  if (status.data && !live) return null;
  const note = live?.note ?? card.data.note ?? "";
  const areaName = live?.areaName ?? card.data.area_name ?? "";
  const when = live
    ? `${freeWhen(i18n, live, planTimeZone(), now)} · ${freeExpiry(i18n, live, now)}`
    : Number.isFinite(endsAt)
      ? Number.isFinite(startsAt) && startsAt > now
        ? t("free.from", { time: freeClock(i18n, new Date(startsAt), planTimeZone(), now) })
        : t("free.until", { time: freeClock(i18n, new Date(endsAt), planTimeZone(), now) })
      : "";

  return (
    // Drawn by hand: the card of somebody who is free, in its colour.
    <div
      className="sticker flex items-center gap-3 rounded-card bg-lime p-4 text-[#17122b]"
      data-testid="profile-free"
    >
      <span className="relative grid shrink-0 place-items-center">
        <span
          className="absolute inset-0 animate-pulse-ring rounded-[0.85rem] bg-white"
          aria-hidden
        />
        <Avatar user={user} outlined className="relative" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-black">
          {isSelf ? t("free.mine.now") : t("free.profile", { name: nameOf({ user }) })}
          {areaName && <span className="ml-1.5 text-sm font-bold opacity-75">📍{areaName}</span>}
        </p>
        {note && <p className="truncate text-sm font-bold">{quoted(i18n.language, note)}</p>}
        {when && <p className="text-xs font-bold opacity-75">{when}</p>}
      </div>
      {isSelf ? (
        <Link
          to="/plans/free"
          className="pressable sticker-sm inline-flex h-9 shrink-0 items-center rounded-full bg-surface px-4 text-sm font-black text-ink"
        >
          {t("free.mine.edit")}
        </Link>
      ) : (
        live && (
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0"
            loading={answer.isPending}
            onClick={() =>
              live.answeredByMe
                ? setOpen(true)
                : answer.mutate({ status: live }, { onSuccess: () => setOpen(true) })
            }
            labels={[`✓ ${t("free.asoboSent")}`, t("free.asobo")]}
          >
            {live.answeredByMe ? `✓ ${t("free.asoboSent")}` : t("free.asobo")}
          </Button>
        )
      )}
      {!isSelf && <FreeFriendSheet status={open ? live : undefined} onOpenChange={setOpen} />}
    </div>
  );
}
