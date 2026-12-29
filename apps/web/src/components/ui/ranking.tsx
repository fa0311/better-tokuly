import { Link, type LinkProps } from "@tanstack/react-router";
import type { FirstRead } from "@tokuly/core/query";
import { aloneInIt, type Place, rankMark, shownPlaces } from "@tokuly/core/ranking";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { UserRow } from "#/components/identity";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { Button } from "./button";
import { ChoiceChips } from "./choice-chips";
import { Held } from "./held";
import { NotRead, notRead } from "./not-read";
import { Skeleton } from "./page";

/** The periods a ranking may count, in the words of `common:ranking.periods`. */
type Period = "week" | "season" | "allTime";
/** Among whom: `common:ranking.circles`. */
export type Circle = "friends" | "everyone";

/**
 * What a ranking counts over and among whom, above it: a line of chips for each that has a choice, in
 * the same words for every ranking. The app has the same component.
 */
export function RankingPicker<P extends Period = never>({
  periods,
  circle,
  className,
}: {
  periods?: { of: readonly P[]; value: P; onChange(period: NoInfer<P>): void };
  circle?: { value: Circle; onChange(circle: Circle): void };
  className?: string;
}) {
  const { t } = useTranslation("common");
  return (
    <div className={cn("flex flex-wrap gap-2 empty:hidden", className)}>
      {circle && (
        <ChoiceChips<Circle>
          label={t("ranking.among")}
          options={(["friends", "everyone"] as const).map((value) => ({
            value,
            label: t(`ranking.circles.${value}`),
          }))}
          {...circle}
        />
      )}
      {periods && periods.of.length > 1 && (
        <ChoiceChips<P>
          label={t("choose.period")}
          options={periods.of.map((value) => ({
            value,
            label: t(`ranking.periods.${value as Period}`),
          }))}
          value={periods.value}
          onChange={periods.onChange}
        />
      )}
    </div>
  );
}

/** One place: somebody, what they have, and what a press on them opens. */
export interface RankedPerson extends Place {
  value: string;
  unit?: string;
  /** Under the name. */
  note?: ReactNode;
  /** Where the row leads, or what it opens; neither: it does nothing. */
  to?: LinkProps;
  onOpen?(): void;
  /** What that is, for screen readers ("あおいのあしあとを見る"). */
  opens?: string;
}

/**
 * The one ranking list: the place, the person, the number and its unit. The first ten are shown and the
 * reader's own place with them, wherever it is; the rest at a press. The app has the same component.
 */
export function RankingList({
  label,
  read,
  namespace,
  entries = [],
  mine,
  waiting,
  dates,
  empty,
  invite,
  foot,
}: {
  /** What is ranked, for screen readers. */
  label: string;
  read: FirstRead;
  /** Of the words for what went wrong. */
  namespace: "quest" | "footprints" | "school" | "ask";
  entries?: readonly RankedPerson[];
  /** The reader's own place, when `entries` may be without it. */
  mine?: RankedPerson;
  /** Another ranking was picked and is on its way: the people stay, without places and numbers. */
  waiting?: boolean;
  /** Which days are counted, and the way to the ones before and after (`later` is undefined at the last). */
  dates?: { text: string; earlier?: () => void; later?: () => void };
  /** In place of the list when nobody is in it. */
  empty: ReactNode;
  /** Said to somebody who is the only one in it, with the way to more friends. */
  invite?: string;
  /** A rule of what counts, below. */
  foot?: string;
}) {
  const { t } = useTranslation("common");
  const [all, setAll] = useState(false);
  const { places, more } = shownPlaces(entries, mine, all);
  return (
    <div className="sticker rounded-card bg-surface p-2">
      {dates && (
        <div className="flex min-h-8 items-center gap-1 px-1">
          {dates.earlier && (
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={t("ranking.earlier")}
              onClick={dates.earlier}
            >
              <ChevronLeft className="size-5" />
            </Button>
          )}
          <p
            className={cn(
              "min-w-0 flex-1 text-xs font-bold text-ink-soft",
              dates.earlier ? "text-center" : "px-2",
            )}
          >
            {dates.text}
          </p>
          {dates.earlier && (
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={t("ranking.later")}
              disabled={!dates.later}
              onClick={dates.later}
            >
              <ChevronRight className="size-5" />
            </Button>
          )}
        </div>
      )}
      {notRead(read) ? (
        <NotRead
          query={read}
          namespace={namespace}
          compact
          loading={
            <Held>
              <div className="flex flex-col gap-2 p-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            </Held>
          }
        />
      ) : places.length === 0 ? (
        empty
      ) : (
        <ol aria-label={label} aria-busy={waiting} className={cn(waiting && "opacity-50")}>
          {places.map(({ place, apart }) => (
            <li key={place.user?.id ?? place.rank}>
              {apart && (
                <span className="block px-4 py-1 text-center text-ink-faint" aria-hidden>
                  ⋯
                </span>
              )}
              <PlaceRow place={place} waiting={waiting} />
            </li>
          ))}
        </ol>
      )}
      {more > 0 && (
        <Button variant="ghost" size="sm" className="w-full" onClick={() => setAll(true)}>
          {t("ranking.all")}
        </Button>
      )}
      {invite && !notRead(read) && aloneInIt(entries) && (
        <div className="m-2 flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
          <span className="text-2xl" aria-hidden>
            👯
          </span>
          <p className="min-w-0 flex-1 text-sm font-bold text-ink-soft">{invite}</p>
          <Link
            to="/friends"
            search={{ tab: "find" }}
            className="pressable sticker-sm inline-flex h-9 shrink-0 items-center rounded-full bg-lime px-4 text-sm font-black text-[#17122b]"
          >
            {t("ranking.addFriends")}
          </Link>
        </div>
      )}
      {foot && <p className="px-3 pt-2 pb-1.5 text-xs text-ink-faint">{foot}</p>}
    </div>
  );
}

function PlaceRow({ place, waiting }: { place: RankedPerson; waiting?: boolean }) {
  const { t } = useTranslation("common");
  const look = cn(
    "rounded-2xl px-3 py-2.5",
    place.me ? "bg-brand-soft" : "transition-colors",
    !place.me && (place.to || place.onOpen) && "hover:bg-surface-2",
  );
  const row = (
    <UserRow
      user={place.user}
      link={false}
      hideHandle
      you={place.me}
      onClick={place.onOpen}
      className={cn(place.onOpen && look)}
      note={place.note}
      leading={
        <span className="w-8 shrink-0 text-center text-lg font-black tabular-nums">
          {!waiting && (
            <>
              <span aria-hidden>{rankMark(place.rank)}</span>
              {place.rank > 0 && (
                <span className="sr-only">{t("ranking.place", { rank: place.rank })}</span>
              )}
            </>
          )}
        </span>
      }
    >
      <span className="shrink-0 text-right font-black tabular-nums">
        {!waiting && (
          <>
            {place.value}
            {place.unit && (
              <span className="ml-0.5 text-xs font-bold text-ink-faint">{place.unit}</span>
            )}
          </>
        )}
      </span>
      {place.opens && <span className="sr-only">{place.opens}</span>}
    </UserRow>
  );
  if (place.onOpen) return row;
  return place.to ? (
    <Link {...place.to} className={cn("block", look)}>
      {row}
    </Link>
  ) : (
    <div className={look}>{row}</div>
  );
}
