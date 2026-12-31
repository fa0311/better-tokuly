import { live, toMillis } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { isOpenStreamVisibility, streamCategoryOf } from "@tokuly/core/live";
import { formatCount } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { FillsDown, Held } from "#/components/held";
import { UserFace, UserName, useHeldChannel } from "#/components/identity";
import { HashtagLink } from "#/components/named-links";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { TextLinkCard } from "#/features/engagement/link-card";
import { SubscribeButton } from "#/features/video/subscribe-button";
import { useNow } from "#/lib/clock";
import { ClipStrip } from "./clips";
import { useTopSupporters } from "./data";
import { LiveMark, useFormatMoment, ViewerCount } from "./parts";

const { StreamStatus } = live;

/** When it started, ended or starts. */
function useMoment(summary: live.StreamSummary): string | undefined {
  const formatMoment = useFormatMoment();
  const { t } = useTranslation("live");
  const now = useNow(30_000);
  if (summary.status === StreamStatus.LIVE && summary.startedAt)
    return t("info.startedAgo", {
      minutes: Math.max(1, Math.round((now - toMillis(summary.startedAt)) / 60_000)),
    });
  if (summary.status === StreamStatus.ENDED && summary.endedAt)
    return t("info.endedAt", { time: formatMoment(toMillis(summary.endedAt)) });
  if (summary.scheduledAt)
    return t("upcoming.startsAt", {
      time: formatMoment(toMillis(summary.scheduledAt)),
    });
  return undefined;
}

/**
 * Everything about a stream besides its picture and its chat, behind the line under the picture:
 * the whole title, when and what it is, the channel with its subscribe button, what the streamer
 * wrote, who gave the most, and the clips cut from it.
 */
export function StreamDetailsSheet({
  stream,
  visible,
  onClose,
}: {
  stream: live.Stream;
  visible: boolean;
  onClose(): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="live-details">
      <View className="max-h-[560px] flex-shrink">
        <ScrollView contentContainerClassName="gap-4 px-4 pt-4 pb-6">
          {stream.summary && <Details stream={stream} summary={stream.summary} />}
        </ScrollView>
      </View>
    </Sheet>
  );
}

function Details({ stream, summary }: { stream: live.Stream; summary: live.StreamSummary }) {
  const { t, i18n } = useTranslation("live");
  const emojiText = useEmojiText();
  const moment = useMoment(summary);
  const channel = useHeldChannel(summary.channel);
  const category = streamCategoryOf(summary.category);
  const onAir = summary.status === StreamStatus.LIVE;
  const about = summary.game
    ? `🎮 ${summary.game}`
    : category && `${category.emoji} ${t(`category.${category.key}`)}`;
  return (
    <>
      <View className="gap-1.5">
        <Heading>{emojiText(summary.title, 18)}</Heading>
        <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
          {onAir && <LiveMark />}
          {onAir && <ViewerCount count={summary.viewerCount} />}
          {moment && <Text className="text-sm font-bold text-ink-soft">{moment}</Text>}
          {about && <Text className="text-sm font-bold text-ink-soft">{about}</Text>}
        </View>
      </View>
      {channel && (
        <View className="flex-row items-center gap-3">
          <UserFace channel={channel} size="md" />
          <View className="min-w-0 flex-1">
            <UserName channel={channel} />
            <Text className="text-xs text-ink-soft">
              {t("info.subscribers", {
                count: Number(channel.subscriberCount),
                formatted: formatCount(i18n.language, channel.subscriberCount),
              })}
            </Text>
          </View>
          {!stream.viewer?.isOwner && (
            <SubscribeButton channel={channel} subscribed={stream.viewer?.subscribed ?? false} />
          )}
        </View>
      )}
      {(stream.description !== "" || stream.tags.length > 0) && (
        <View className="gap-2 rounded-2xl bg-surface-2 p-3">
          {stream.description !== "" && (
            <Text className="text-sm leading-relaxed text-ink">
              {emojiText(stream.description, 14)}
            </Text>
          )}
          <TextLinkCard text={stream.description} preview={stream.linkPreview} />
          {stream.tags.length > 0 && (
            <View className="flex-row flex-wrap gap-x-3 gap-y-1">
              {stream.tags.map((tag) => (
                <HashtagLink key={tag} tag={tag} scope="live" />
              ))}
            </View>
          )}
        </View>
      )}
      <FillsDown>
        <TopSupporters streamId={summary.id} />
        {isOpenStreamVisibility(summary.visibility) && summary.status !== StreamStatus.UPCOMING && (
          <ClipStrip of="stream" id={summary.id} />
        )}
      </FillsDown>
    </>
  );
}

/** Who gave the most on the stream; nothing when nobody did. */
function TopSupporters({ streamId }: { streamId: string }) {
  const { t, i18n } = useTranslation("live");
  // Unread is quiet: a stream nobody gave to has none.
  const query = useTopSupporters(streamId);
  const supporters = query.data ?? [];
  if (query.isLoading) return <Held />;
  if (supporters.length === 0) return null;
  return (
    <View testID="top-supporters" className="gap-2">
      <Heading level={4}>{t("supporters.title")}</Heading>
      <View className="flex-row flex-wrap gap-2">
        {supporters.map((supporter, index) => (
          <View
            key={supporter.user?.id ?? index}
            className="max-w-full flex-row items-center gap-2 rounded-full bg-surface-2 py-1 pr-3 pl-1"
          >
            <UserFace user={supporter.user} size="xs" />
            <View className="shrink">
              <UserName user={supporter.user} size="sm" />
            </View>
            <Text className="text-sm font-black text-ink">
              🪙 {compactCount(Number(supporter.coins), i18n.language)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
