import type { chat } from "@tokuly/api";
import { groupAsSender, playTime, type Shown } from "@tokuly/core/chat";
import { ChevronDown, Hourglass } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { UserFace, useNameOf } from "#/components/identity";
import { useNowUntil } from "#/lib/clock";
import { useTheme } from "#/lib/theme";
import { slowModeText } from "./text";

/** Above the text field, for a manager of an anonymous group: who the next message is from. */
export function PostAsChoice({
  conversation,
  me,
  asGroup,
  onChange,
}: {
  conversation: chat.Conversation;
  me: Shown;
  asGroup: boolean;
  onChange(asGroup: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const group = groupAsSender(conversation);
  const shown = asGroup ? group : me;
  const entry = (user: Shown, forGroup: boolean) => ({
    key: forGroup ? "post-as-group" : "post-as-persona",
    label: t("anonymous.postAs", { name: nameOf({ user }) }),
    icon: <UserFace user={user} size="xs" link={false} />,
    checked: asGroup === forGroup,
    onPress: () => onChange(forGroup),
  });
  return (
    <>
      <Pressable
        testID="post-as"
        accessibilityRole="button"
        accessibilityHint={t("anonymous.postAsChange")}
        hitSlop={4}
        onPress={() => setOpen(true)}
        className="min-h-9 max-w-full flex-row items-center gap-1.5 self-start rounded-full bg-surface-2 py-1 pr-2.5 pl-1.5"
      >
        <UserFace user={shown} size="xs" link={false} />
        <Text numberOfLines={1} className="shrink text-xs font-bold text-ink">
          {t("anonymous.postAs", { name: nameOf({ user: shown }) })}
        </Text>
        <ChevronDown size={14} color={colors.ink} />
      </Pressable>
      <ActionSheet
        visible={open}
        title={t("anonymous.postAsChange")}
        actions={[entry(me, false), entry(group, true)]}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

/** Above the text field, for who waits between two messages. */
export function SlowModeLine({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <View testID="slow-mode" className="flex-row items-center gap-1 px-1">
      <Hourglass size={14} color={colors["ink-soft"]} />
      <Text className="text-xs font-bold text-ink-soft">
        {`${t("anonymous.slowMode")} · ${slowModeText(conversation.slowModeSeconds)}`}
      </Text>
    </View>
  );
}

/**
 * Where the send button is, while the next message waits: how long still (nothing while the last
 * one is on its way).
 */
export function SlowModeWait({ until }: { until: number | undefined }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const now = useNowUntil(until, 1000);
  const left = playTime(Math.ceil(Math.max(0, (until ?? 0) - now) / 1000));
  return (
    <View
      testID="slow-mode-wait"
      accessible
      accessibilityRole="button"
      accessibilityState={{ disabled: true }}
      accessibilityLabel={
        until === undefined ? t("composer.send") : t("anonymous.wait", { time: left })
      }
      className="h-11 w-11 items-center justify-center rounded-full bg-surface-3"
    >
      {until === undefined ? (
        <Hourglass size={20} color={colors["ink-soft"]} />
      ) : (
        <Text className="text-xs font-black text-ink-soft">{left}</Text>
      )}
    </View>
  );
}
