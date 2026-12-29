import { useInfiniteQuery } from "@tanstack/react-query";
import { type live, toMillis } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { liveQueries } from "@tokuly/core/live";
import { formatCount } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { LoadFailed } from "#/components/load-failed";
import { LoadMore } from "#/components/load-more";
import { useAccountTimeZone, useFormatMoment } from "#/lib/account";
import { giftClient } from "#/lib/api";

/**
 * The gifts a channel received (`streamId`: on that stream alone, else each with the stream it came
 * on), newest first, with the total and what
 * reaches the streamer after the fee. Read again with every
 * pushed gift (`LiveChats.apply`).
 */
export function GiftsPane({ channelId, streamId = "" }: { channelId: string; streamId?: string }) {
  const { t, i18n } = useTranslation("live");
  const timeZone = useAccountTimeZone();
  const moment = useFormatMoment();
  const query = useInfiniteQuery(liveQueries.receivedGifts(giftClient, channelId, streamId));
  const gifts = query.data?.pages.flatMap((page) => page.gifts) ?? [];
  const first = query.data?.pages[0];
  const count = (value: bigint) => formatCount(i18n.language, value);
  // Of one stream the hour says enough.
  const time = ({ createdAt }: live.Gift) => {
    if (!createdAt) return "";
    const ms = toMillis(createdAt);
    return streamId ? formatDate(i18n.language, ms, "time", timeZone) : moment(ms);
  };
  if (query.isPending) return <div className="m-3 h-24 animate-pulse rounded-2xl bg-surface-2" />;
  if (query.isLoadingError)
    return (
      <div className="p-4">
        <LoadFailed query={query} />
      </div>
    );
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3" data-testid="gifts">
      {first && first.totalCoins > 0n && (
        <p
          className="mb-3 flex flex-wrap items-baseline gap-x-3 rounded-2xl bg-surface-2 px-3 py-2"
          data-testid="gifts-total"
        >
          <span className="text-sm font-bold text-ink-soft">{t("giftHistory.total")}</span>
          <span className="text-lg font-black tabular-nums">🪙 {count(first.totalCoins)}</span>
          <span className="text-xs font-bold text-ink-soft">
            {t("giftHistory.totalNet", {
              count: Number(first.totalNetCoins),
              coins: count(first.totalNetCoins),
            })}
          </span>
        </p>
      )}
      {gifts.length === 0 ? (
        <div className="px-1 py-6 text-center">
          <p className="font-black">{t("giftHistory.emptyReceivedTitle")}</p>
          <p className="mt-1 text-sm text-ink-soft">{t("giftHistory.emptyReceivedBody")}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {gifts.map((gift) => (
            <li
              key={gift.id}
              className="rounded-2xl bg-sun/30 px-3 py-2 text-sm"
              data-testid="gift-row"
            >
              <span className="flex items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate font-black">
                  {gift.sender?.displayName ?? t("common:identity.deleted")}
                </span>
                <span className="shrink-0 font-black tabular-nums">🪙 {count(gift.coins)}</span>
              </span>
              {!streamId && (
                <span className="mt-0.5 block truncate text-xs font-bold text-ink-soft">
                  {gift.streamTitle || t("giftHistory.streamGone")}
                </span>
              )}
              {gift.message && <span className="mt-0.5 block break-words">{gift.message}</span>}
              <span className="mt-0.5 block text-xs font-bold text-ink-faint tabular-nums">
                {time(gift)} · {t("giftHistory.net", { coins: count(gift.netCoins) })}
              </span>
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={query} />
    </div>
  );
}
