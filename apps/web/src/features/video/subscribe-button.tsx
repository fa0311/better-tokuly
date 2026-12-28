import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, video } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Bell, BellOff, BellRing, UserMinus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { RelationButton, type RelationButtonProps } from "#/components/relation-button";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { channelClient, videoKeys } from "./api";

const { NotificationLevel } = video;

export interface SubscribeButtonProps {
  channel: Pick<common.ChannelSummary, "id" | "name">;
  /** Whether the viewer subscribes now, as the server last said. */
  subscribed: boolean;
  /** Their notification level; only meaningful while subscribed. */
  notificationLevel?: video.NotificationLevel;
  /** The video being watched, so the creator learns what won the subscriber. */
  sourceVideoId?: string;
  size?: RelationButtonProps["size"];
  className?: string;
}

/**
 * Subscribes to a channel. Once subscribed it becomes a menu for the
 * notification level (all, personalized, none) and for unsubscribing. Not for
 * the viewer's own channels: the server refuses those.
 */
export function SubscribeButton({
  channel,
  subscribed,
  notificationLevel,
  sourceVideoId,
  size = "md",
  className,
}: SubscribeButtonProps) {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  // What the last tap made of it, until the server's answer has spread through the cache.
  const [local, setLocal] = useState<{
    subscribed: boolean;
    level: video.NotificationLevel;
    basis: string;
  } | null>(null);
  // Once the server's state has moved on from what the tap was based on, it speaks again.
  const basis = `${subscribed}:${notificationLevel ?? 0}`;
  const pending = local?.basis === basis ? local : null;
  const isSubscribed = pending?.subscribed ?? subscribed;
  const level = pending?.level ?? (notificationLevel || NotificationLevel.PERSONALIZED);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
    void queryClient.invalidateQueries({ queryKey: videoKeys.videos });
    void queryClient.invalidateQueries({ queryKey: videoKeys.subscriptionsFeed });
    // An open stream page says whether the viewer subscribes to its channel.
    void queryClient.invalidateQueries({ queryKey: liveKeys.streams });
  };
  const onError = (error: unknown) => {
    setLocal(null);
    toast.error(errorMessage(error, { namespace: "video" }));
  };

  const subscribe = useMutation({
    mutationFn: (next: video.NotificationLevel) =>
      channelClient().subscribe({
        channelId: channel.id,
        notificationLevel: next,
        sourceVideoId: sourceVideoId ?? "",
      }),
    onMutate: (next) => {
      const first = !isSubscribed;
      setLocal({ subscribed: true, level: next || NotificationLevel.PERSONALIZED, basis });
      return { first };
    },
    onSuccess: (_response, _next, context) => {
      if (context?.first) say(VIDEO_ANSWERS, "subscribe.done", { name: nameOf({ channel }) });
      refresh();
    },
    onError,
  });
  const unsubscribe = useMutation({
    mutationFn: () => channelClient().unsubscribe({ channelId: channel.id }),
    onMutate: () => setLocal({ subscribed: false, level: NotificationLevel.PERSONALIZED, basis }),
    onSuccess: () => {
      say(VIDEO_ANSWERS, "subscribe.undone", { name: nameOf({ channel }) });
      refresh();
    },
    onError,
  });

  const LevelIcon =
    level === NotificationLevel.ALL ? BellRing : level === NotificationLevel.NONE ? BellOff : Bell;
  const levelAction = (value: video.NotificationLevel, key: string, icon: ReactNode) => ({
    label: `${level === value ? "✓ " : ""}${t(`subscribe.level.${key}`)}`,
    icon,
    onSelect: () => subscribe.mutate(value),
  });
  return (
    <RelationButton
      kind="subscribe"
      about={nameOf({ channel })}
      state={isSubscribed ? "active" : "none"}
      size={size}
      className={className}
      loading={!isSubscribed && subscribe.isPending}
      onClick={() => subscribe.mutate(NotificationLevel.UNSPECIFIED)}
      activeIcon={<LevelIcon className="size-4" />}
      aria-label={isSubscribed ? t("subscribe.manage", { name: nameOf({ channel }) }) : undefined}
      actions={
        isSubscribed
          ? [
              levelAction(NotificationLevel.ALL, "all", <BellRing />),
              levelAction(NotificationLevel.PERSONALIZED, "personalized", <Bell />),
              levelAction(NotificationLevel.NONE, "none", <BellOff />),
              {
                label: t("subscribe.cancel"),
                icon: <UserMinus />,
                danger: true,
                onSelect: () => unsubscribe.mutate(),
              },
            ]
          : undefined
      }
      data-testid="subscribe-button"
    />
  );
}
