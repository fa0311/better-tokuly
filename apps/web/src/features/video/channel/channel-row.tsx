import type { common, video } from "@tokuly/api";
import type { ReactNode } from "react";
import { UserFace, UserName } from "#/components/identity";
import { useTranslation } from "#/lib/use-translation";
import { formatCount } from "../format";
import { SubscribeButton } from "../subscribe-button";

/** A channel in a list: face, name, subscribers, and the subscribe button (or `trailing` in its place). */
export function ChannelRow({
  channel,
  subscribed,
  notificationLevel,
  trailing,
}: {
  channel: common.ChannelSummary;
  subscribed: boolean;
  notificationLevel?: video.NotificationLevel;
  trailing?: ReactNode;
}) {
  const { t } = useTranslation("video");
  return (
    <div data-testid="channel-row" className="flex items-center gap-3 rounded-2xl px-3 py-2.5">
      <UserFace channel={channel} besideName size="md" outlined />
      <div className="min-w-0 flex-1">
        <UserName channel={channel} className="font-bold" />
        <span className="block truncate text-sm text-ink-soft">
          @{channel.handle}・
          {t("channel.subscribers", {
            count: Number(channel.subscriberCount),
            formatted: formatCount(channel.subscriberCount),
          })}
        </span>
      </div>
      {trailing ?? (
        <SubscribeButton
          channel={channel}
          subscribed={subscribed}
          notificationLevel={notificationLevel}
          size="sm"
        />
      )}
    </div>
  );
}
