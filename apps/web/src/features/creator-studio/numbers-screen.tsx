import { Link } from "@tanstack/react-router";
import { DEFAULT_SPAN, SPANS_OF_A_YEAR } from "@tokuly/core/span";
import { NUMBER_KINDS, type NumberKind, type NumbersSearch } from "@tokuly/core/video/numbers";
import { Plus } from "lucide-react";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SpanPicker } from "#/components/ui/span-picker";
import { Tabs } from "#/components/ui/tabs";
import { StreamReports } from "#/features/live/studio/reports";
import { ShortAnalytics, ShortSubject, ShortsAnalytics } from "#/features/shorts/studio/analytics";
import { ChannelAnalytics } from "#/features/video/studio/analytics";
import { useTranslation } from "#/lib/use-translation";
import { ChannelPicker } from "./channel-picker";
import { useStudioChannel } from "./channel-selection";

/** What each kind is called, and the page of つくる it is made on. */
const KINDS = {
  videos: { label: "common:nav.video", home: "/studio/videos" },
  shorts: { label: "common:nav.shorts", home: "/shorts/studio" },
  streams: { label: "common:nav.live", home: "/studio/live" },
} as const satisfies Record<NumberKind, { label: string; home: string }>;

/**
 * `/studio/analytics`: how a channel is doing, its videos, its shorts and its streams on one page.
 * The channel and the span lead everything below them; streams are counted one by one and have no span.
 */
export function NumbersScreen({
  search,
  onSearchChange,
}: {
  search: NumbersSearch;
  onSearchChange(next: NumbersSearch): void;
}) {
  const { t } = useTranslation(["video", "common"]);
  const { query, channels, channel } = useStudioChannel();
  const { kind = "videos", short, span = DEFAULT_SPAN } = search;
  const channelId = channel?.summary?.id;

  return (
    <Page title={t("studio.analytics.title")} back={KINDS[kind].home} wide>
      {notRead(query) ? (
        <NotRead
          query={query}
          namespace="video"
          loading={<Skeleton className="h-96 rounded-card" />}
        />
      ) : !channelId ? (
        <EmptyState
          emoji="📊"
          title={t("studio.analytics.needChannel")}
          action={
            <Link
              to="/studio/channels/new"
              className="pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              <Plus className="size-4" />
              {t("studio.welcome.action")}
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Tabs<NumberKind>
            className="self-start"
            items={NUMBER_KINDS.map((value) => ({ value, label: t(KINDS[value].label) }))}
            value={kind}
            onChange={(next) => onSearchChange({ span, ...(next !== "videos" && { kind: next }) })}
          />
          {short ? (
            <ShortSubject short={short} span={span} />
          ) : (
            <ChannelPicker channels={channels} selectedId={channelId} />
          )}
          {kind !== "streams" && (
            <SpanPicker
              className="-mx-4 px-4"
              spans={SPANS_OF_A_YEAR}
              value={span}
              onChange={(next) => onSearchChange({ ...search, span: next })}
            />
          )}
          {kind === "streams" ? (
            <StreamReports key={channelId} channelId={channelId} />
          ) : kind === "videos" ? (
            <ChannelAnalytics key={channelId} channelId={channelId} span={span} />
          ) : short ? (
            <ShortAnalytics key={short} short={short} span={span} />
          ) : (
            <ShortsAnalytics key={channelId} id={channelId} span={span} />
          )}
        </div>
      )}
    </Page>
  );
}
