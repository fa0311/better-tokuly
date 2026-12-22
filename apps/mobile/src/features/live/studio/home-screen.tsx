import { useInfiniteQuery } from "@tanstack/react-query";
import { live, toMillis } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { liveKeys, STREAM_VISIBILITIES } from "@tokuly/core/live";
import { nextCursor } from "@tokuly/core/query";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Gift, Layers, Plus, Radio, ShieldCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { LoadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Page, Section, Skeleton, Spinner } from "#/components/page";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { hrefOf } from "#/features/navigation/destinations";
import { useMe } from "#/features/session/store";
import { ChannelPicker } from "#/features/video/studio/channel-picker";
import { useStudioChannel } from "#/features/video/studio/data";
import { useTheme } from "#/lib/theme";
import { MyClips } from "../clips";
import { analyticsClient, useChannelStreams, useModeratedChannels } from "../data";
import { Countdown, clock, formatMoment, thumbnailOf } from "../parts";
import { NoChannel, StatusChip } from "./parts";

const { StreamStatus } = live;

/** The tools around streaming, by the web's path; one the app has no screen for opens on the web. */
const TOOLS = [
  { path: "/studio/live/overlays", icon: Layers, label: "overlays.title" },
  { path: "/studio/live/moderation", icon: ShieldCheck, label: "moderation.title" },
  { path: "/live/gifts", icon: Gift, label: "giftHistory.title" },
] as const;

/** `/studio/live`: a channel's streams and how they went, the way to start one, and the tools around it. */
export function LiveStudioScreen() {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const me = useMe();
  const { query, channels, channel, select } = useStudioChannel();
  const channelId = channel?.summary?.id;
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return (
      <LoadFailed
        testID="live-studio-error"
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  if (!channelId)
    return (
      <Page>
        <NoChannel />
        <ModeratedLink />
      </Page>
    );
  return (
    <Page testID="live-studio">
      {channels.length > 1 && (
        <View className="-mx-4">
          <ChannelPicker channels={channels} selectedId={channelId} onSelect={select} />
        </View>
      )}
      <Button
        testID="live-studio-new"
        icon={<Plus size={18} color={colors["on-brand"]} />}
        onPress={() => router.push("/studio/live/new")}
      >
        {t("studio.new")}
      </Button>
      <View accessibilityLabel={t("studio.tools")} className="flex-row flex-wrap gap-2">
        {TOOLS.map(({ path, icon: Icon, label }) => (
          <Button
            key={path}
            testID={`live-tool-${path.split("/").at(-1)}`}
            size="sm"
            variant="secondary"
            icon={<Icon size={16} color={colors.ink} />}
            onPress={() => router.push(hrefOf(path) as never)}
          >
            {t(label)}
          </Button>
        ))}
      </View>
      <ChannelStreams key={channelId} channelId={channelId} />
      <Reports key={`reports-${channelId}`} channelId={channelId} />
      {me?.user && (
        <View className="gap-2">
          <Heading>{t("clip.mine")}</Heading>
          <MyClips userId={me.user.id} />
        </View>
      )}
    </Page>
  );
}

/** The way to the chats of others that someone without a channel of their own keeps in order. */
function ModeratedLink() {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const { data } = useModeratedChannels();
  if (!data?.length) return null;
  return (
    <Button
      testID="live-tool-moderation"
      variant="secondary"
      icon={<ShieldCheck size={16} color={colors.ink} />}
      onPress={() => router.push("/studio/live/moderation")}
    >
      {t("moderation.title")}
    </Button>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-1 text-lg font-black text-ink">
      {children}
    </Text>
  );
}

function ChannelStreams({ channelId }: { channelId: string }) {
  const { t } = useTranslation("live");
  const query = useChannelStreams(channelId);
  if (query.isPending)
    return (
      <View className="gap-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </View>
    );
  if (query.isLoadingError)
    return (
      <LoadFailed
        compact
        testID="studio-streams-error"
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  const streams = query.data?.pages.flatMap((page) => page.streams) ?? [];
  if (streams.length === 0)
    return <EmptyState emoji="🎙️" title={t("studio.emptyTitle")} body={t("studio.emptyBody")} />;
  const open = streams.filter((stream) => stream.status !== StreamStatus.ENDED);
  const past = streams.filter((stream) => stream.status === StreamStatus.ENDED);
  return (
    <>
      {open.length > 0 && (
        <View testID="studio-open-streams" className="gap-2">
          <Heading>{t("studio.open")}</Heading>
          {open.map((stream) => (
            <StudioStreamRow key={stream.id} stream={stream} />
          ))}
        </View>
      )}
      {past.length > 0 && (
        <View testID="studio-past-streams" className="gap-2">
          <Heading>{t("studio.past")}</Heading>
          {past.map((stream) => (
            <StudioStreamRow key={stream.id} stream={stream} />
          ))}
        </View>
      )}
      <LoadMore button testID="studio-streams-more" query={query} />
    </>
  );
}

/** A stream of the person: where it stands, who may watch, and the way into its control room. */
function StudioStreamRow({ stream }: { stream: live.StreamSummary }) {
  const { t, i18n } = useTranslation("live");
  const emojiText = useEmojiText();
  const picture = thumbnailOf(stream);
  const visibility = STREAM_VISIBILITIES.find((entry) => entry.value === stream.visibility);
  const small = "text-xs font-bold text-ink-soft";
  return (
    <Pressable
      testID={`studio-stream-${stream.shortId}`}
      accessibilityRole="button"
      onPress={() => router.push(`/studio/live/${stream.shortId}` as never)}
      className="flex-row gap-3 rounded-2xl active:bg-surface-2"
    >
      <View className="aspect-video w-32 self-start overflow-hidden rounded-2xl bg-[#17122b]">
        {picture ? (
          <Image source={picture} style={{ flex: 1 }} contentFit="cover" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Radio size={24} color="#ffffff80" />
          </View>
        )}
      </View>
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={2} className="text-sm leading-snug font-black text-ink">
          {emojiText(stream.title, 14)}
        </Text>
        <View className="flex-row flex-wrap items-center gap-1.5">
          <StatusChip status={stream.status} />
          {visibility && (
            <Text className="overflow-hidden rounded-full bg-surface-2 px-2.5 py-1 text-xs font-black text-ink-soft">
              {t(`visibility.${visibility.key}`)}
            </Text>
          )}
        </View>
        {stream.status === StreamStatus.UPCOMING && stream.scheduledAt ? (
          <View className="flex-row flex-wrap items-center gap-x-2">
            <Text className={small}>
              {formatMoment(toMillis(stream.scheduledAt), i18n.language)}
            </Text>
            <Countdown targetMs={toMillis(stream.scheduledAt)} className={small} />
          </View>
        ) : (
          <Text className={small}>
            {stream.status === StreamStatus.LIVE
              ? t("viewers", {
                  formatted: compactCount(Number(stream.viewerCount), i18n.language),
                })
              : stream.endedAt
                ? formatMoment(toMillis(stream.endedAt), i18n.language)
                : t("status.waiting")}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

/** The streams of a channel that went on air, with their headline numbers; a tap opens the report. */
function Reports({ channelId }: { channelId: string }) {
  const { t, i18n } = useTranslation("live");
  const emojiText = useEmojiText();
  const query = useInfiniteQuery({
    queryKey: liveKeys.reports(channelId),
    queryFn: ({ pageParam }) =>
      analyticsClient().listStreamReports({ channelId, page: { cursor: pageParam, limit: 20 } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  const reports = query.data?.pages.flatMap((page) => page.reports) ?? [];
  if (query.isLoadingError)
    return (
      <LoadFailed
        compact
        testID="stream-reports-error"
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  if (reports.length === 0) return null;
  const count = (value: bigint) => compactCount(Number(value), i18n.language);
  return (
    <View testID="stream-reports" className="gap-2">
      <Heading>{t("studio.reports")}</Heading>
      <Section>
        {reports.map((report) => (
          <Pressable
            key={report.stream?.id}
            testID={`report-${report.stream?.shortId}`}
            accessibilityRole="button"
            onPress={() =>
              router.push(`/studio/live/${report.stream?.shortId ?? ""}/analytics` as never)
            }
            className="gap-1.5 border-b border-line px-4 py-3 active:bg-surface-2"
          >
            <Text numberOfLines={1} className="text-sm font-black text-ink">
              {emojiText(report.stream?.title ?? "", 14)}
            </Text>
            <View className="flex-row flex-wrap gap-x-4 gap-y-1">
              {(
                [
                  ["duration", clock(Number(report.durationSeconds))],
                  ["peak", count(report.peakViewers)],
                  ["chat", count(report.chatMessageCount)],
                  ["gifts", count(report.giftCoins)],
                ] as const
              ).map(([key, value]) => (
                <Text key={key} className="text-xs font-bold text-ink-soft">
                  {t(`studio.report.${key}`)} <Text className="font-black text-ink">{value}</Text>
                </Text>
              ))}
            </View>
          </Pressable>
        ))}
      </Section>
      <LoadMore button testID="stream-reports-more" query={query} />
    </View>
  );
}
