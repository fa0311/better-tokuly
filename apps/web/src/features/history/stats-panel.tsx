import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { flagEmoji } from "@tokuly/core/footprints";
import { formatNumber } from "@tokuly/core/format";
import { activityMeta, historyQueries } from "@tokuly/core/history";
import { placeQueries } from "@tokuly/core/places";
import type { ReactNode } from "react";
import { Heading } from "#/components/ui/block";
import { StatTile, StatTiles } from "#/components/ui/facts";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { PlaceRow, placeClient } from "#/features/places";
import { useFormatDistance } from "#/features/settings/preferences";
import { compactDuration, kmh } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { historyClient } from "./api";

/**
 * The numbers of a stretch of time: how far, how many places, how I got around, and where I keep
 * going. `children` stand below them once they are all there, so that nothing pushes them down.
 */
export function StatsPanel({
  from,
  to,
  children,
}: {
  from?: Date;
  to?: Date;
  children?: ReactNode;
}) {
  const formatDistance = useFormatDistance();
  const { t, i18n } = useTranslation("history");
  const stats = useQuery(historyQueries.stats(historyClient, { from, to }));
  // Unread is quiet: the numbers stand without the list of favourite places.
  // "Where I keep going" comes from my places: each carries how often I have been.
  const places = useQuery(placeQueries.mine(placeClient));
  const top = [...(places.data?.places ?? [])]
    .filter((place) => place.myVisitCount > 0)
    .sort((a, b) => b.myVisitCount - a.myVisitCount)
    .slice(0, 5);

  const data = stats.data;
  const moving = (data?.byActivity ?? []).filter(
    (entry) =>
      entry.activity !== geo.Activity.STILL &&
      entry.activity !== geo.Activity.UNSPECIFIED &&
      entry.distanceMeters > 0,
  );
  const longest = Math.max(1, ...moving.map((entry) => entry.distanceMeters));
  const nothing =
    data && data.distanceMeters < 1 && data.visitCount === 0 && Number(data.cellCount) === 0;

  return (
    <>
      {notRead(stats) ? (
        <NotRead query={stats} loading={<Skeleton className="h-64" />} />
      ) : !data || nothing ? (
        <Nothing of="historyStats" />
      ) : (
        <div className="flex flex-col gap-5">
          {/* Drawn by hand: how far they went, a card in its colour over the tiles. */}
          <section
            className="sticker rounded-card bg-brand p-5 text-on-brand"
            aria-label={t("stats.distance")}
          >
            <p className="text-sm font-black opacity-80">{t("stats.distance")}</p>
            <p className="text-4xl font-black tabular-nums" data-testid="stats-distance">
              {formatDistance(data.distanceMeters)}
            </p>
            {data.maxSpeedMps > 0.5 && (
              <p className="mt-1 text-sm font-bold opacity-80">
                {t("stats.maxSpeed", { speed: kmh(data.maxSpeedMps) })}
              </p>
            )}
          </section>

          <StatTiles>
            <StatTile
              label={`📍 ${t("stats.visits")}`}
              value={formatNumber(i18n.language, data.visitCount)}
            />
            <StatTile
              label={`🏷️ ${t("stats.places")}`}
              value={formatNumber(i18n.language, data.placeCount)}
            />
            <StatTile
              label={`✨ ${t("stats.cells")}`}
              value={formatNumber(i18n.language, Number(data.cellCount))}
            />
            <StatTile
              label={`🗾 ${t("stats.regions")}`}
              value={formatNumber(i18n.language, data.regionCount)}
            />
            <StatTile
              label={`🌙 ${t("stats.nightsAway")}`}
              value={formatNumber(i18n.language, data.nightsAway)}
            />
            <StatTile
              label={`🤜 ${t("stats.bumps")}`}
              value={formatNumber(i18n.language, data.bumpCount)}
            />
          </StatTiles>

          {data.countryCodes.length > 0 && (
            <section
              className="sticker rounded-card bg-surface p-5"
              aria-label={t("stats.countries")}
            >
              <Heading level={3}>{t("stats.countriesCount", { count: data.countryCount })}</Heading>
              <p className="mt-2 flex flex-wrap gap-2 text-3xl">
                {data.countryCodes.map((code) => (
                  <span key={code} title={code} role="img" aria-label={code}>
                    {flagEmoji(code)}
                  </span>
                ))}
              </p>
            </section>
          )}

          {moving.length > 0 && (
            <section
              className="sticker rounded-card bg-surface p-5"
              aria-label={t("stats.byActivity")}
            >
              <Heading level={3}>{t("stats.byActivity")}</Heading>
              <ul className="mt-3 flex flex-col gap-3">
                {moving
                  .sort((a, b) => b.distanceMeters - a.distanceMeters)
                  .map((entry) => {
                    const meta = activityMeta(entry.activity);
                    return (
                      <li key={entry.activity}>
                        <div className="flex items-baseline justify-between gap-2 text-sm font-bold">
                          <span>
                            {meta.emoji} {t(`activity.${meta.key}`)}
                          </span>
                          <span className="text-ink-soft tabular-nums">
                            {formatDistance(entry.distanceMeters)} ·{" "}
                            {compactDuration(i18n.language, Number(entry.durationSeconds) * 1000)}
                          </span>
                        </div>
                        <div
                          className="mt-1 h-3 overflow-hidden rounded-full bg-surface-3"
                          aria-hidden
                        >
                          <div
                            className="h-full rounded-full bg-lime"
                            style={{
                              width: `${Math.max(3, (entry.distanceMeters / longest) * 100)}%`,
                            }}
                          />
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </section>
          )}

          {top.length > 0 && (
            <section aria-label={t("stats.topPlaces")}>
              <Heading>{t("stats.topPlaces")}</Heading>
              <ol className="mt-3 flex flex-col gap-3">
                {top.map((place) => (
                  <li key={place.id}>
                    <PlaceRow place={place} />
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
      {!stats.isPending && !places.isPending && children}
    </>
  );
}
