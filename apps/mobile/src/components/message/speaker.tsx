import type { common } from "@tokuly/api";
import { ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { UserFace, useNameOf } from "#/components/identity";
import { useTheme } from "#/lib/theme";

/** Someone the next message can be from: oneself, a channel of one's own, the group one manages. */
export interface Speaker {
  id: string;
  user?: common.UserSummary;
  channel?: common.ChannelSummary;
  /** How it is offered; its name, unless said otherwise. */
  label?: string;
}

/** The line above the field where the room lets one choose who the next message is from. */
export function SpeakerChoice({
  title,
  speakers,
  value,
  onChange,
}: {
  title: string;
  speakers: Speaker[];
  value: string;
  onChange(id: string): void;
}) {
  const nameOf = useNameOf();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const labelOf = (speaker: Speaker) => speaker.label ?? nameOf(speaker);
  const face = ({ user, channel }: Speaker) => (
    <UserFace user={user} channel={channel} size="xs" link={false} />
  );
  const chosen = speakers.find(({ id }) => id === value) ?? speakers[0];
  if (!chosen) return null;
  return (
    <>
      <Pressable
        testID="post-as"
        accessibilityRole="button"
        accessibilityHint={title}
        hitSlop={4}
        onPress={() => setOpen(true)}
        className="min-h-9 max-w-full flex-row items-center gap-1.5 self-start rounded-full bg-surface-2 py-1 pr-2.5 pl-1.5"
      >
        {face(chosen)}
        <Text numberOfLines={1} className="shrink text-xs font-bold text-ink">
          {labelOf(chosen)}
        </Text>
        <ChevronDown size={14} color={colors.ink} />
      </Pressable>
      <ActionSheet
        visible={open}
        title={title}
        actions={speakers.map((speaker) => ({
          key: `post-as-${speaker.id || "me"}`,
          label: labelOf(speaker),
          icon: face(speaker),
          checked: speaker === chosen,
          onPress: () => onChange(speaker.id),
        }))}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
