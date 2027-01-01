import { type common, video } from "@tokuly/api";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Bell, BellOff, BellRing, UserMinus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNameOf } from "#/components/identity";
import { RelationButton } from "#/components/relation-button";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useSubscribe } from "./data";

const { NotificationLevel } = video;

const LEVELS = [
  { level: NotificationLevel.ALL, key: "all", Icon: BellRing },
  { level: NotificationLevel.PERSONALIZED, key: "personalized", Icon: Bell },
  { level: NotificationLevel.NONE, key: "none", Icon: BellOff },
] as const;

/**
 * 登録 / 登録済み for a channel, as the shared `RelationButton`. Once subscribed, a tap opens the notification
 * level (all, personalized, none) and the way out. The tap shows at once;
 * the server's state takes over once it has moved on from what the tap was
 * based on. Not for the viewer's own channels: the server refuses those.
 */
export function SubscribeButton({
  channel,
  subscribed,
  notificationLevel,
  sourceVideoId,
  size = "sm",
  block,
}: {
  channel: Pick<common.ChannelSummary, "id" | "name" | "version">;
  subscribed: boolean;
  notificationLevel?: video.NotificationLevel;
  /** The video being watched, so the creator learns what won the subscriber. */
  sourceVideoId?: string;
  size?: "sm" | "md";
  block?: boolean;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const change = useSubscribe();
  const basis = `${subscribed}:${notificationLevel ?? 0}`;
  const [local, setLocal] = useState<{
    subscribed: boolean;
    level: video.NotificationLevel | undefined;
    basis: string;
  } | null>(null);
  const pending = local?.basis === basis ? local : null;
  const isSubscribed = pending?.subscribed ?? subscribed;
  const shownLevel =
    (pending ? pending.level : notificationLevel) || NotificationLevel.PERSONALIZED;

  const LevelIcon = LEVELS.find(({ level }) => level === shownLevel)?.Icon ?? Bell;

  const set = async (next: boolean, level?: video.NotificationLevel) => {
    setLocal({ subscribed: next, level, basis });
    if (!(await change(channel.id, next, { level, sourceVideoId }))) return setLocal(null);
    // Another level of the same subscription shows on its button.
    if (next !== isSubscribed)
      say(VIDEO_ANSWERS, next ? "subscribe.done" : "subscribe.undone", {
        name: nameOf({ channel }),
      });
  };

  return (
    <RelationButton
      testID={isSubscribed ? "video-subscribed" : "video-subscribe"}
      kind="subscribe"
      state={isSubscribed ? "active" : "none"}
      size={size}
      block={block}
      activeIcon={<LevelIcon color={colors.ink} size={size === "sm" ? 14 : 16} />}
      onPress={() => void set(true)}
      actionsTitle={t("subscribe.manage", { name: nameOf({ channel }) })}
      actions={
        isSubscribed
          ? [
              ...LEVELS.map(({ level, key, Icon }) => ({
                key: `level-${key}`,
                label: `${shownLevel === level ? "✓ " : ""}${t(`subscribe.level.${key}`)}`,
                icon: <Icon size={20} color={colors.ink} />,
                onPress: () => void set(true, level),
              })),
              {
                key: "unsubscribe",
                label: t("subscribe.cancel"),
                icon: <UserMinus size={20} color={colors["word-danger"]} />,
                destructive: true,
                onPress: () => void set(false),
              },
            ]
          : undefined
      }
    />
  );
}
