import { Link } from "@tanstack/react-router";
import type { plans } from "@tokuly/api";
import { freeBadge, freeExpiry, hasFreeEnded, isFreeRunning } from "@tokuly/core/plans";
import { Check, ChevronRight, Plus } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { UserName, useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useFreeBoard } from "../api";
import { planTimeZone } from "../dates";
import type { PlanDraft } from "../draft";
import { useAnswerFree } from "./answer";
import { FreeFriendSheet } from "./friend-sheet";

// The map and the chats draw the strip: its form comes with the first time somebody says so.
const SetFreeSheet = onDemand(
  () => import("./set-free-sheet").then((module) => module.SetFreeSheet),
  "toast",
  "nothing",
);

/** Who is free, the person's own status, and what a tap does: shared by the strip and the row. */
function useFreeNow() {
  const now = useNow(15_000);
  const board = useFreeBoard();
  const answer = useAnswerFree();
  // Not there before it is asked for; closed, it stays, with what was typed.
  const [setting, setSetting] = useState<boolean>();
  const [opened, setOpened] = useState<{ userId: string; draft?: PlanDraft }>();
  // The person's own place in the row: a button until it is said, then the way to it.
  const own = useRef<HTMLElement>(null);
  const ownRef = (element: HTMLElement | null) => {
    own.current = element;
  };
  const statuses = (board.data?.statuses ?? []).filter(
    (status) => status.user && !hasFreeEnded(status, now),
  );
  const mine =
    board.data?.mine && !hasFreeEnded(board.data.mine, now) ? board.data.mine : undefined;
  const openedStatus = opened && statuses.find((status) => status.user?.id === opened.userId);
  const open = (status: plans.FreeStatus) => setOpened({ userId: status.user?.id ?? "" });
  const asobo = (status: plans.FreeStatus) => {
    if (status.answeredByMe) return open(status);
    // One tap answers; the sheet that follows offers a chat or a plan.
    answer.mutate(
      { status },
      {
        onSuccess: (response) =>
          setOpened({ userId: status.user?.id ?? "", draft: response.planDraft }),
      },
    );
  };
  return {
    now,
    board,
    statuses,
    mine,
    ownRef,
    say: () => setSetting(true),
    open,
    asobo,
    sheets: (
      <>
        {setting !== undefined && (
          <SetFreeSheet
            open={setting}
            onOpenChange={setSetting}
            current={mine}
            finalFocus={() => own.current ?? true}
          />
        )}
        <FreeFriendSheet
          status={openedStatus}
          draft={opened?.draft}
          onOpenChange={(next) => !next && setOpened(undefined)}
        />
      </>
    ),
  };
}

/**
 * The strip where it is a guest (the chat list, the map's friend list): one row of one height,
 * whatever it holds and while it is read, so the list under it never waits and never moves. While
 * nobody is free it is the way to say so oneself; else pills that scroll sideways, the person's own
 * first, then what its host has to say about now (`children`), then each friend's with its
 * "あそぼ！". The person's own is wide with its hint only once nobody else is known to be in it, so it
 * never grows small again under a finger. The app's `FreeRow` is the same.
 */
export function FreeRow({
  className,
  label,
  waiting = false,
  children,
}: {
  className?: string;
  /** What the row is, where it holds more than who is free. */
  label?: string;
  /** What the host has to say is not known yet: what stands after it is not shown before it. */
  waiting?: boolean;
  children?: ReactNode;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  // Unread is quiet: the row then offers to say ひま oneself, as it does while nobody is free.
  const { now, board, statuses, mine, ownRef, say, open, asobo, sheets } = useFreeNow();
  const unknown = waiting || board.paging.isLoading;
  const quiet = !unknown && !mine && statuses.length === 0 && !children;
  return (
    <section
      aria-label={label ?? t("free.strip.title")}
      className={className}
      data-testid="free-row"
    >
      {/* Its height is known: only the pills wait for those before them (`data-room`), not the page. */}
      <div
        data-room=""
        className="fills-down scrollbar-none -mx-4 flex h-14 items-start gap-2 overflow-x-auto px-4"
      >
        {mine ? (
          <Link
            ref={ownRef}
            to="/plans/free"
            className="pressable sticker-sm flex h-12 shrink-0 items-center gap-2 rounded-full bg-lime px-4 font-black text-[#17122b]"
          >
            <span className="text-xl" aria-hidden>
              🙌
            </span>
            {t("free.strip.mine")}
            {mine.answerCount > 0 && (
              <span className="rounded-full bg-pink px-2 py-0.5 text-xs text-white">
                {t("free.strip.answers", { count: mine.answerCount })}
              </span>
            )}
          </Link>
        ) : (
          <button
            ref={ownRef}
            type="button"
            onClick={say}
            className={cn(
              "pressable sticker-sm flex h-12 items-center gap-2.5 rounded-full bg-surface px-4 text-left",
              quiet ? "min-w-0 flex-1" : "shrink-0",
            )}
          >
            <span className="text-xl" aria-hidden>
              🙌
            </span>
            <span className="shrink-0 font-black">{t("free.strip.set")}</span>
            {quiet && (
              <>
                <span className="min-w-0 flex-1 truncate text-xs font-bold text-ink-soft">
                  {t("free.strip.setHint")}
                </span>
                <Plus className="size-5 shrink-0 text-ink-soft" />
              </>
            )}
          </button>
        )}
        {unknown && <Held />}
        {children}
        {statuses.map((status) => (
          <div
            key={status.user?.id}
            className="sticker-sm flex h-12 max-w-72 shrink-0 items-center gap-2 rounded-full bg-surface pr-1.5 pl-2"
            data-testid="free-friend"
          >
            <button
              type="button"
              onClick={() => open(status)}
              className="flex h-full min-w-0 items-center gap-2 text-left"
              aria-label={t("free.friend.title", { name: nameOf({ user: status.user }) })}
            >
              <Avatar user={status.user} size="sm" />
              <span className="min-w-0">
                <span className="block truncate text-sm leading-tight font-black">
                  <UserName user={status.user} link={false} />
                </span>
                <span className="block truncate text-[11px] leading-tight font-bold text-ink-soft">
                  {freeBadge(i18n, status, planTimeZone(), now)}
                </span>
              </span>
            </button>
            <Asobo status={status} onClick={() => asobo(status)} className="px-3" />
          </div>
        ))}
      </div>
      {sheets}
    </section>
  );
}

/**
 * Who is free right now, as a strip of faces that scrolls sideways: the
 * person's own tile first ("ひま！" sets a status), then every friend whose
 * status they may see, each with an "あそぼ！" button that answers in one tap.
 * It keeps itself current and drops statuses the moment they run out.
 */
export function FreeFriendsStrip() {
  const { t, i18n } = useTranslation("plans");
  const me = useMe();
  const { now, board, statuses, mine, ownRef, say, open, asobo, sheets } = useFreeNow();

  return (
    <section aria-label={t("free.strip.title")}>
      <div className="mb-2 flex items-center gap-2 px-1">
        <Heading level={3} oneLine className="flex-1">
          {t("free.strip.title")}
          {statuses.length > 0 && (
            <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-xs font-black text-[#17122b]">
              {statuses.length}
            </span>
          )}
        </Heading>
        <Link
          to="/plans/free"
          className="flex items-center text-sm font-bold text-ink-soft hover:text-ink"
        >
          {t("free.strip.all")}
          <ChevronRight className="size-4" />
        </Link>
      </div>
      <ul className="scrollbar-none -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-2">
        <li className="snap-start">
          {mine ? (
            <Link
              ref={ownRef}
              to="/plans/free"
              className="pressable sticker flex h-44 w-32 flex-col items-center gap-1 rounded-card bg-lime p-3 text-center text-[#17122b]"
            >
              <PulseFace user={me?.user} live={isFreeRunning(mine, now)} />
              <span className="mt-1 text-sm font-black">{t("free.strip.mine")}</span>
              <span className="line-clamp-2 text-xs font-bold opacity-80">
                {mine.note || freeExpiry(i18n, mine, now)}
              </span>
              {mine.answerCount > 0 && (
                <span className="mt-auto rounded-full bg-pink px-2 py-0.5 text-xs font-black text-white">
                  {t("free.strip.answers", { count: mine.answerCount })}
                </span>
              )}
            </Link>
          ) : (
            <button
              ref={ownRef}
              type="button"
              onClick={say}
              className="pressable sticker flex h-44 w-32 flex-col items-center justify-center gap-2 rounded-card bg-surface p-3 text-center"
            >
              <span className="grid size-14 place-items-center rounded-[1.1rem] border-2 border-dashed border-ink-faint text-ink-soft">
                <Plus className="size-7" />
              </span>
              <span className="text-lg font-black">{t("free.strip.set")}</span>
              <span className="text-xs font-bold text-balance text-ink-soft">
                {t("free.strip.setHint")}
              </span>
            </button>
          )}
        </li>
        {board.isPending &&
          [0, 1].map((i) => (
            <li key={i}>
              <Skeleton className="h-44 w-32 rounded-card" />
            </li>
          ))}
        {statuses.map((status) => (
          <li key={status.user?.id} className="snap-start">
            <FriendTile
              status={status}
              now={now}
              onOpen={() => open(status)}
              onAsobo={() => asobo(status)}
            />
          </li>
        ))}
        {board.paging.hasNextPage && (
          <li className="flex h-44 w-16 shrink-0 items-center justify-center">
            <LoadMore query={board.paging} />
          </li>
        )}
        {board.paging.isLoadingError ? (
          <li className="flex h-44 w-64 shrink-0 flex-col justify-center">
            <NotRead query={board.paging} namespace="plans" compact />
          </li>
        ) : (
          !board.isPending &&
          statuses.length === 0 &&
          !board.paging.hasNextPage && (
            <li className="flex h-44 w-56 shrink-0 flex-col justify-center rounded-card border-2 border-dashed border-line px-4 text-sm font-bold text-ink-soft">
              <span className="text-2xl">🦗</span>
              <span className="mt-1">{t("free.strip.empty")}</span>
              <span className="text-xs text-ink-faint">{t("free.strip.emptyBody")}</span>
            </li>
          )
        )}
      </ul>

      {sheets}
    </section>
  );
}

function FriendTile({
  status,
  now,
  onOpen,
  onAsobo,
}: {
  status: plans.FreeStatus;
  now: number;
  onOpen(): void;
  onAsobo(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const live = isFreeRunning(status, now);
  return (
    <div
      className="sticker flex h-44 w-32 flex-col items-center rounded-card bg-surface p-3 text-center"
      data-testid="free-friend"
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-0 w-full flex-1 flex-col items-center gap-0.5"
        aria-label={t("free.friend.title", { name: nameOf({ user: status.user }) })}
      >
        <PulseFace user={status.user} live={live} />
        <span className="mt-1 w-full truncate text-sm font-black">
          <UserName user={status.user} link={false} />
        </span>
        <span
          className={cn(
            "max-w-full truncate rounded-full px-2 text-[11px] font-black",
            live ? "bg-lime text-[#17122b]" : "bg-surface-2 text-ink-soft",
          )}
        >
          {freeBadge(i18n, status, planTimeZone(), now)}
        </span>
        {status.note && (
          <span className="line-clamp-1 w-full text-xs font-bold text-ink-soft">{status.note}</span>
        )}
      </button>
      <Asobo status={status} onClick={onAsobo} className="mt-1.5 w-full" />
    </div>
  );
}

/** "あそぼ！" to a friend who is free, or that it was said. */
function Asobo({
  status,
  onClick,
  className,
}: {
  status: plans.FreeStatus;
  onClick(): void;
  className: string;
}) {
  const { t } = useTranslation("plans");
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "pressable sticker-sm inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-full text-sm font-black",
        status.answeredByMe ? "bg-surface-2 text-ink-soft" : "bg-pink text-white",
        className,
      )}
    >
      {status.answeredByMe ? (
        <>
          <Check className="size-4" strokeWidth={3} />
          {t("free.asoboSent")}
        </>
      ) : (
        t("free.asobo")
      )}
    </button>
  );
}

/** A face with a ring that pulses while the person is free right now. */
export function PulseFace({ user, live }: { user: plans.FreeStatus["user"]; live: boolean }) {
  return (
    <span className="relative grid place-items-center">
      {live && (
        <span
          className="absolute inset-0 animate-pulse-ring rounded-[1.1rem] bg-lime"
          aria-hidden
        />
      )}
      <Avatar
        user={user}
        size="lg"
        outlined
        className="relative [&>span]:size-14 [&>span]:rounded-[1.1rem]"
      />
    </span>
  );
}
