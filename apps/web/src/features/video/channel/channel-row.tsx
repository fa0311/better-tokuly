import type { common, video } from "@tokuly/api";
import type { ReactNode } from "react";
import { UserRow, useHeldChannel } from "#/components/identity";
import { useTranslation } from "#/lib/use-translation";
import { formatCount } from "../format";
import { SubscribeButton } from "../subscribe-button";

/** A channel in a list: face, name, subscribers, and the subscribe button (or `trailing` in its place). */
export function ChannelRow({
  channel: given,
  subscribed,
  notificationLevel,
  trailing,
}: {
  channel: common.ChannelSummary;
  subscribed: boolean;
  notificationLevel?: video.NotificationLevel;
  trailing?: ReactNode;
}) {
  const { t, i18n } = useTranslation("video");
  const channel = useHeldChannel(given);
  return (
    <div className="@container">
      <UserRow
        data-testid="channel-row"
        channel={channel}
        outlined
        // On a line of its own: after a long handle it would be cut.
        note={t("channel.subscribers", {
          count: Number(channel.subscriberCount),
          formatted: formatCount(i18n.language, channel.subscriberCount),
        })}
        className="flex-wrap gap-y-2 rounded-2xl px-3 py-2.5"
      >
        {/* Under the name where the two do not fit side by side: a phone. */}
        <div className="shrink-0 @max-sm:w-full @max-sm:pl-14">
          {trailing ?? (
            <SubscribeButton
              channel={channel}
              subscribed={subscribed}
              notificationLevel={notificationLevel}
              size="sm"
            />
          )}
        </div>
      </UserRow>
    </div>
  );
}
