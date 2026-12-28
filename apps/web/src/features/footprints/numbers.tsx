import { useQuery } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import {
  explorerLevel,
  footprintQueries,
  footprintsWithheld,
  formatPercent,
  personGone,
  topRegion,
} from "@tokuly/core/footprints";
import { personQuery } from "@tokuly/core/profile";
import { Gift } from "lucide-react";
import { type ReactNode, useState } from "react";
import { UserLink, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { GazetteerCredit } from "#/features/places";
import { profileClient } from "#/lib/api";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { footprintClient, regionName } from "./api";
import { type Board, Leaderboard } from "./leaderboard";
import { useNewLevels } from "./level-ups";
import { Meter } from "./meter";
import { RecapDialog, RecapTeaser, useRecap } from "./recap";
import { RegionList } from "./region-list";

/** The parts of one's own numbers, a tab of the sheet each. */
export type NumbersPart = "record" | "regions" | "ranking";

/**
 * One's own あしあと in numbers, for the sheet of the map's layer: the scratch map as a game, with
 * levels, the レポート, the regions and the ranking among friends.
 */
export function MyNumbers({
  part,
  board,
  onBoard,
  onRegion,
}: {
  part: NumbersPart;
  board: Board;
  onBoard(board: Board): void;
  /** A region of the list was picked: its ranking. */
  onRegion(regionId: string): void;
}) {
  const stats = useQuery(footprintQueries.stats(footprintClient));
  useNewLevels(stats.data);
  const regions = stats.data?.regions ?? [];
  if (part === "ranking")
    return (
      <Leaderboard
        regions={regions.flatMap((stat) => (stat.region ? [stat.region] : []))}
        board={board}
        onBoard={onBoard}
      />
    );
  if (stats.isPending)
    return (
      <Held>
        <Skeleton className="h-44" />
      </Held>
    );
  if (stats.isLoadingError)
    return <CouldNotRead busy={stats.isFetching} retry={() => void stats.refetch()} />;
  if (regions.length === 0 && Number(stats.data.totalCellCount) === 0)
    return (
      <>
        <Nothing of="footprints" />
        <PrivacyNote />
      </>
    );
  if (part === "regions")
    return (
      <div className="flex flex-col gap-4">
        <RegionList stats={regions} coach onPick={onRegion} />
        {regions.length > 0 && <GazetteerCredit className="text-center" />}
      </div>
    );
  return <Record stats={stats.data} />;
}

/** The headline, the level and the totals, what is new since the last look, and who may see it. */
function Record({ stats }: { stats: geo.GetFootprintStatsResponse }) {
  const { t, i18n } = useTranslation("footprints");
  const [recapOpen, setRecapOpen] = useState(false);
  const recap = useRecap();
  const total = Number(stats.totalCellCount);
  const explorer = explorerLevel(total);
  const top = topRegion(stats.regions);
  const km2 = stats.world?.exploredKm2 ?? 0;
  return (
    <div className="flex flex-col gap-4">
      <section aria-label={t("hero.label")}>
        {top?.region && (
          <p className="text-2xl leading-snug font-black" data-testid="footprint-headline">
            {t("hero.headline", {
              region: regionName(top.region, i18n.language),
              percent: formatPercent(top.percent),
            })}
          </p>
        )}
        <div className="mt-3 flex items-center gap-4">
          <div className="sticker grid size-16 shrink-0 place-items-center rounded-2xl bg-lime text-[#17122b]">
            <span className="text-center leading-none">
              <span className="block text-[10px] font-black">Lv.</span>
              <span className="block text-2xl font-black">{explorer.level}</span>
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-black">{t(`titles.${explorer.title}`)}</p>
            <Meter className="mt-1.5" value={explorer.progress} label={t("hero.levelProgress")} />
            <p className="mt-1 text-xs font-bold text-ink-soft">
              {t("hero.toNext", { count: explorer.next - total, level: explorer.level + 1 })}
            </p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Fact label={t("hero.cells")} value={total.toLocaleString()} />
          <Fact
            label={t("hero.countries", { count: stats.countryCount })}
            value={String(stats.countryCount)}
          />
          <Fact label={t("hero.area")} value={`${km2.toFixed(km2 < 100 ? 1 : 0)} km²`} />
        </dl>
      </section>
      <Button
        variant="secondary"
        block
        icon={<Gift className="size-4" />}
        onClick={() => setRecapOpen(true)}
      >
        {t("recap.open")}
      </Button>
      {recap.isLoading && <Held />}
      {recap.data && <RecapTeaser recap={recap.data} onOpen={() => setRecapOpen(true)} />}
      <PrivacyNote />
      <RecapDialog open={recapOpen} onOpenChange={setRecapOpen} />
    </div>
  );
}

function PrivacyNote() {
  const { t } = useTranslation("footprints");
  return <p className="text-center text-xs text-ink-faint">{t("privacyNote")}</p>;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 px-2 py-2.5">
      <dd className="truncate text-lg font-black tabular-nums">{value}</dd>
      <dt className="text-[11px] font-bold text-ink-faint">{label}</dt>
    </div>
  );
}

/**
 * Somebody's あしあと in numbers, as far as they show them. Three different things can go wrong, and
 * only two of them are an answer: the person does not exist, they keep their footprints to
 * themselves, or the request simply failed, which is worth another try and must not read as either.
 */
export function PersonNumbers({ userId }: { userId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("footprints");
  const profile = useQuery(personQuery(profileClient, userId));
  const stats = useQuery(footprintQueries.stats(footprintClient, userId));
  const user = profile.data?.profile?.user;
  const name = nameOf({ user });
  const total = Number(stats.data?.totalCellCount ?? 0);
  const regions = stats.data?.regions ?? [];

  if (profile.isPending || stats.isPending) return <Skeleton className="h-44" />;
  if (personGone(profile.error) || personGone(stats.error))
    return <Quiet emoji="🧭" title={t("friend.notFound")} />;
  if (footprintsWithheld(stats.error))
    return (
      <Quiet emoji="🤫" title={t("friend.privateTitle", { name })} body={t("friend.privateBody")} />
    );
  if (profile.isLoadingError || stats.isLoadingError)
    return (
      <CouldNotRead
        busy={profile.isFetching || stats.isFetching}
        retry={() => {
          for (const query of [profile, stats]) if (readFailed(query)) void query.refetch();
        }}
      />
    );
  return (
    <div className="flex flex-col gap-4">
      <section className="flex items-center gap-4">
        {user && (
          <UserLink user={user} aria-label={name}>
            <Avatar user={user} size="lg" outlined />
          </UserLink>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black">
            {total > 0 ? t("friend.summary", { count: total }) : t("friend.none", { name })}
          </p>
          {total > 0 && (
            <p className="text-sm font-bold text-ink-soft">
              Lv.{explorerLevel(total).level} {t(`titles.${explorerLevel(total).title}`)} ·{" "}
              {t("friend.countries", { count: stats.data.countryCount })}
            </p>
          )}
        </div>
      </section>
      <RegionList stats={regions} />
      {regions.length > 0 && <GazetteerCredit className="text-center" />}
    </div>
  );
}

function CouldNotRead({ busy, retry }: { busy: boolean; retry(): void }) {
  const { t } = useTranslation("footprints");
  return (
    <Quiet
      emoji="🌀"
      title={t("friend.failedTitle")}
      body={t("friend.failedBody")}
      action={
        <Button variant="secondary" loading={busy} onClick={retry}>
          {t("friend.retry")}
        </Button>
      }
    />
  );
}

function Quiet({
  emoji,
  title,
  body,
  action,
}: {
  emoji: string;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
      <div className="text-6xl" aria-hidden>
        {emoji}
      </div>
      <p className="mt-2 text-lg font-black">{title}</p>
      {body && <p className="max-w-xs text-sm leading-relaxed text-ink-soft">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
