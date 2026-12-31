import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type live, toMillis } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { liveQueries, tierByLevel } from "@tokuly/core/live";
import type { FirstRead } from "@tokuly/core/query";
import type { ReactNode } from "react";
import { UserByline, useNameOf } from "#/components/identity";
import { Coins } from "#/components/ui/coins";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { EmojiText } from "#/features/emoji";
import { useMyChannels } from "#/features/video";
import { BalancePill } from "#/features/wallet";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { giftClient, liveKeys, nextCursor, useGiftTiers } from "../api";
import { tierStyle } from "../model";
import { formatMoment } from "../parts";

type Tab = "sent" | "received";

/** One gift of a history list: its tier's colour, the amount, the words, where and when. */
function GiftRow({
  gift,
  tiers,
  received,
}: {
  gift: live.Gift;
  tiers: live.GiftTier[];
  received: boolean;
}) {
  const { t, i18n } = useTranslation("live");
  const style = tierStyle(tierByLevel(tiers, gift.tier));
  const title = gift.streamTitle || t("giftHistory.streamGone");
  return (
    <li className="flex items-start gap-3 rounded-2xl px-2 py-3" data-testid="gift-row">
      <UserByline
        {...(received ? { user: gift.sender } : { channel: gift.channel })}
        size="md"
        showHandle={false}
        nameClassName="text-base"
        className="flex-1"
      >
        {gift.message && (
          <p className="mt-0.5 text-sm leading-snug break-words">
            <EmojiText text={gift.message} />
          </p>
        )}
        <p className="mt-0.5 truncate text-xs font-bold text-ink-faint">
          {gift.streamTitle ? (
            <Link
              to="/live/$streamId"
              params={{ streamId: gift.streamId }}
              className="hover:underline"
            >
              <EmojiText text={title} />
            </Link>
          ) : (
            title
          )}
        </p>
        {gift.createdAt && (
          <p className="text-xs font-bold text-ink-faint" data-testid="gift-time">
            {formatMoment(toMillis(gift.createdAt), i18n.language)}
          </p>
        )}
      </UserByline>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span
          className="inline-flex h-7 items-center rounded-full border-2 border-ink px-2.5"
          style={style}
          title={t("giftHistory.tier", { level: gift.tier })}
        >
          <Coins amount={gift.coins} size="sm" />
        </span>
        {received && gift.netCoins > 0n && (
          <span className="text-xs font-bold text-ink-faint">
            {t("giftHistory.net", { coins: formatNumber(i18n.language, gift.netCoins) })}
          </span>
        )}
      </div>
    </li>
  );
}

function GiftList({
  query,
  received,
  empty,
}: {
  query: FirstRead & {
    data?: { pages: { gifts: live.Gift[] }[] };
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage(): unknown;
  };
  received: boolean;
  empty: ReactNode;
}) {
  const tiers = useGiftTiers().data?.tiers ?? [];
  const gifts = query.data?.pages.flatMap((page) => page.gifts) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="live"
        loading={
          <div className="flex flex-col gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        }
      />
    );
  if (gifts.length === 0) return empty;
  return (
    <>
      <ul className="flex flex-col divide-y-2 divide-line">
        {gifts.map((gift) => (
          <GiftRow key={gift.id} gift={gift} tiers={tiers} received={received} />
        ))}
      </ul>
      <LoadMore query={query} />
    </>
  );
}

function SentGifts() {
  const query = useInfiniteQuery({
    queryKey: liveKeys.sentGifts,
    queryFn: ({ pageParam }) =>
      giftClient().listSentGifts({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  return <GiftList query={query} received={false} empty={<Nothing of="giftsSent" />} />;
}

/** Gifts received on one of the caller's channels (optionally one stream), with what they add up to. */
export function ReceivedGifts({
  channelId,
  streamId = "",
}: {
  channelId: string;
  streamId?: string;
}) {
  const { t, i18n } = useTranslation("live");
  const query = useInfiniteQuery(liveQueries.receivedGifts(giftClient, channelId, streamId));
  const first = query.data?.pages[0];
  return (
    <>
      {first && first.totalCoins > 0n && (
        <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-1 rounded-2xl bg-surface-2 px-4 py-3">
          <span className="text-sm font-bold text-ink-soft">{t("giftHistory.total")}</span>
          <Coins amount={first.totalCoins} />
          <span className="text-sm font-bold text-ink-soft">
            {t("giftHistory.totalNet", {
              count: Number(first.totalNetCoins),
              coins: formatNumber(i18n.language, first.totalNetCoins),
            })}
          </span>
        </div>
      )}
      <GiftList
        query={query}
        received
        // In the control room of a stream the way to go live is its own button.
        empty={
          streamId ? (
            <EmptyState
              emoji="🎁"
              title={t("giftHistory.emptyReceivedTitle")}
              body={t("giftHistory.emptyReceivedBody")}
            />
          ) : (
            <Nothing of="giftsReceived" />
          )
        }
      />
    </>
  );
}

function ReceivedTab() {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const channels = useMyChannels().data?.channels ?? [];
  const [chosen, setChosen] = useVisitState("gifts channel", "");
  const channelId = chosen || channels[0]?.summary?.id || "";
  if (channels.length === 0)
    return (
      <EmptyState
        emoji="📺"
        title={t("giftHistory.noChannelTitle")}
        body={t("giftHistory.noChannelBody")}
      />
    );
  return (
    <>
      {channels.length > 1 && (
        <SelectField
          className="mb-3"
          label={t("giftHistory.channel")}
          value={channelId}
          onChange={setChosen}
          options={channels.map((channel) => ({
            value: channel.summary?.id ?? "",
            label: nameOf({ channel: channel.summary }),
          }))}
        />
      )}
      <ReceivedGifts channelId={channelId} />
    </>
  );
}

/** `/live/gifts`: the gifts the person sent and the ones their channels received. */
export function GiftHistoryScreen() {
  const { t } = useTranslation("live");
  const [tab, setTab] = useVisitState<Tab>("gifts", "sent");
  return (
    <Page title={t("giftHistory.title")} back="/live" actions={<BalancePill />}>
      <Tabs<Tab>
        className="mb-4"
        items={[
          { value: "sent", label: t("giftHistory.sent") },
          { value: "received", label: t("giftHistory.received") },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "sent" ? <SentGifts /> : <ReceivedTab />}
    </Page>
  );
}
