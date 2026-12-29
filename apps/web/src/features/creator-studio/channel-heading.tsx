import { Link } from "@tanstack/react-router";
import type { video } from "@tokuly/api";
import { writtenViews } from "@tokuly/core/video";
import { Eye, Pencil, Star } from "lucide-react";
import { UserFace, UserLink, UserName, useHandleOf, useHeldChannel } from "#/components/identity";
import { formatCount } from "#/features/video";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

export function ChannelHeading({
  channel,
  compact = false,
}: {
  channel: video.Channel;
  compact?: boolean;
}) {
  const handleOf = useHandleOf();
  const { t, i18n } = useTranslation("video");
  const summary = useHeldChannel(channel.summary);
  if (!summary) return null;
  return (
    <section
      className={cn(
        "sticker mt-3 flex rounded-card bg-surface p-4 sm:items-center",
        compact ? "flex-wrap items-center gap-3" : "flex-col gap-4 sm:flex-row",
      )}
      data-testid="studio-channel"
    >
      {/* Own layout, not UserRow or UserByline: the studio's heading for the channel being managed. */}
      <UserFace channel={summary} size={compact ? "md" : "lg"} outlined />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-xl font-black">
          <UserName channel={summary} />
          {channel.viewer?.isDefault && (
            <span className="inline-flex h-6 items-center gap-1 rounded-full bg-sun px-2.5 text-xs font-black text-[#17122b]">
              <Star className="size-3.5 fill-current" />
              {t("studio.defaultChannel")}
            </span>
          )}
        </p>
        <p className="flex flex-wrap gap-x-3 text-sm font-bold text-ink-soft">
          <span>{handleOf({ channel: summary })}</span>
          <span>
            {t("channel.subscribers", {
              count: Number(summary.subscriberCount),
              formatted: formatCount(i18n.language, summary.subscriberCount),
            })}
          </span>
          <span>
            {t("card.views", {
              count: Number(channel.viewCount),
              formatted: writtenViews(i18n.language, channel.viewCount, "line"),
            })}
          </span>
        </p>
      </div>
      <div className={cn("flex flex-wrap gap-2", compact && "max-sm:w-full")}>
        <UserLink
          channel={summary}
          className="pressable sticker-sm inline-flex h-10 items-center gap-1.5 rounded-full bg-surface px-3 text-sm sm:px-4 font-bold"
        >
          <Eye className="size-4" />
          {t("studio.viewChannel")}
        </UserLink>
        <Link
          to="/studio/channels/$channelId"
          params={{ channelId: summary.id }}
          className="pressable sticker-sm inline-flex h-10 items-center gap-1.5 rounded-full bg-surface px-3 text-sm sm:px-4 font-bold"
        >
          <Pencil className="size-4" />
          {t("actions.edit")}
        </Link>
      </div>
    </section>
  );
}
