import type { common } from "@tokuly/api";
import { social } from "@tokuly/api";
import type { Slot } from "@tokuly/core/actions";
import { Smile, Sticker } from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import type { ActionRuns } from "#/features/engagement/action-tiles";
import { useReason } from "#/features/engagement/action-tiles";
import { StampPicker } from "#/features/stamps/picker";
import { sticker, useTheme } from "#/lib/theme";
import { knock, throwReaction } from "./nudges";

const QUICK = [
  { key: "hearts", kind: social.MapReactionKind.HEARTS, glyph: "❤️" },
  { key: "eyes", kind: social.MapReactionKind.EYES, glyph: "👀" },
  { key: "drinks", kind: social.MapReactionKind.DRINKS, glyph: "🍻" },
] as const;

/** Holding a reaction charges it: one more level every this many milliseconds, up to 5. */
const CHARGE_STEP_MS = 350;
const chargeSince = (startedAt: number) =>
  Math.min(5, 1 + Math.floor((Date.now() - startedAt) / CHARGE_STEP_MS));

/**
 * Things to throw at friends' pins (all of `userIds` at once), as the web's bar: hearts, eyes, "let's hang out", any emoji,
 * a stamp. A tap sends a small one; holding charges it up to a big one.
 */
export function ReactionBar({ userIds }: { userIds: string[] }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const [charge, setCharge] = useState<{ key: string; level: number } | null>(null);
  const [picking, setPicking] = useState<"emoji" | "stamp" | null>(null);
  const hold = useRef<{ startedAt: number; timer: ReturnType<typeof setInterval> } | null>(null);
  useEffect(() => () => clearInterval(hold.current?.timer), []);
  const letGo = () => {
    clearInterval(hold.current?.timer);
    setCharge(null);
  };
  return (
    <View className="gap-1.5">
      <View className="flex-row justify-between">
        {QUICK.map(({ key, kind, glyph }) => {
          const level = charge?.key === key ? charge.level : 0;
          return (
            <RoundTile
              key={key}
              testID={`react-${key}`}
              label={t(`reactions.${key}`)}
              level={level}
              onPressIn={() => {
                const startedAt = Date.now();
                clearInterval(hold.current?.timer);
                hold.current = {
                  startedAt,
                  timer: setInterval(
                    () => setCharge({ key, level: chargeSince(startedAt) }),
                    CHARGE_STEP_MS,
                  ),
                };
              }}
              onPressOut={letGo}
              onPress={() =>
                void throwReaction(
                  userIds,
                  { kind },
                  chargeSince(hold.current?.startedAt ?? Date.now()),
                )
              }
            >
              <Text className="text-2xl">{glyph}</Text>
            </RoundTile>
          );
        })}
        <RoundTile
          testID="react-emoji"
          label={t("reactions.emoji")}
          onPress={() => setPicking("emoji")}
        >
          <Smile size={24} color={colors.sun} />
        </RoundTile>
        <RoundTile
          testID="react-stamp"
          label={t("reactions.stamp")}
          onPress={() => setPicking("stamp")}
        >
          <Sticker size={24} color={colors.brand} />
        </RoundTile>
      </View>
      <Text className="text-center text-[11px] font-bold text-ink-faint">
        {t("reactions.holdHint")}
      </Text>
      <EmojiPicker
        visible={picking === "emoji"}
        once
        onClose={() => setPicking(null)}
        onPick={(emoji) => {
          setPicking(null);
          void throwReaction(userIds, { kind: social.MapReactionKind.EMOJI, emoji }, 2);
        }}
      />
      <StampPicker
        visible={picking === "stamp"}
        onClose={() => setPicking(null)}
        onPick={(stamp) => {
          setPicking(null);
          void throwReaction(userIds, { kind: social.MapReactionKind.STAMP, stampId: stamp.id }, 2);
        }}
      />
    </View>
  );
}

function RoundTile({
  label,
  level = 0,
  children,
  ...press
}: {
  testID: string;
  label: string;
  level?: number;
  children: ReactNode;
  onPress(): void;
  onPressIn?(): void;
  onPressOut?(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      // A hold is a bigger one, however long: it still ends as a press.
      onLongPress={press.onPressIn ? () => {} : undefined}
      {...press}
      onPressOut={press.onPressOut}
      className={`size-12 items-center justify-center rounded-full ${level > 0 ? "bg-brand-soft" : "bg-surface-2"}`}
      style={level > 0 ? { transform: [{ scale: 1 + level * 0.12 }] } : undefined}
    >
      {children}
      {level > 1 && (
        <View className="absolute -top-1 -right-1 size-5 items-center justify-center rounded-full bg-pink">
          <Text className="text-[10px] font-black text-white">×{level}</Text>
        </View>
      )}
    </Pressable>
  );
}

/**
 * Knock taps stack until the finger pauses this long. People knock three to five times a second,
 * so a burst holds together, and it still goes out soon after the last tap.
 */
const KNOCK_BURST_PAUSE_MS = 700;

const NUDGES = [
  { id: "bump", tone: "sun", hint: "nudge.bumpHint", rule: "nudge.bumpRule" },
  { id: "buzz", tone: "brand", hint: "nudge.buzzHint", rule: "nudge.buzzRule" },
  { id: "knock", tone: "coral", hint: "nudge.knockHint", rule: "nudge.knockHint" },
] as const;

/** Bump, buzz and knock, each saying when it works. */
export function NudgeRow({
  user,
  name,
  slots,
  runs,
}: {
  user: common.UserSummary;
  name: string;
  slots: readonly Slot[];
  runs: ActionRuns;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const reasonOf = useReason();
  const [knocks, setKnocks] = useState(0);
  const pending = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Quick taps stack into one burst, like knocking on a door.
  const stackKnock = () => {
    pending.current = Math.min(20, pending.current + 1);
    setKnocks(pending.current);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const count = pending.current;
      pending.current = 0;
      setKnocks(0);
      void knock({ user, name }, count);
    }, KNOCK_BURST_PAUSE_MS);
  };
  return (
    <View className="flex-row gap-2">
      {NUDGES.map(({ id, tone, hint, rule }) => {
        const slot = slots.find((candidate) => candidate.id === id);
        if (!slot) return null;
        const reason = reasonOf(slot);
        const refusal = reason && `${t(`map:${rule}`)} ${reason}`;
        const Icon = ACTION_ICONS[slot.icon];
        const run = runs[id];
        return (
          <View key={id} className="flex-1">
            <Pressable
              testID={`nudge-${id}`}
              accessibilityRole="button"
              accessibilityLabel={t(slot.label)}
              accessibilityHint={refusal ?? t(`map:${hint}`)}
              onPress={() => {
                if (refusal) toast(refusal);
                else if (id === "knock") stackKnock();
                else if (typeof run === "function") run();
              }}
              className={`h-20 items-center justify-center gap-1 rounded-control bg-surface px-1 active:opacity-70 ${refusal ? "opacity-55" : ""}`}
              style={sticker(colors, "sm")}
            >
              <Icon size={20} color={colors[tone]} />
              <Text numberOfLines={1} className="text-xs font-black text-ink">
                {id === "knock" && knocks > 0 ? `${t(slot.label)} ×${knocks}` : t(slot.label)}
              </Text>
              <Text numberOfLines={1} className="text-[10px] font-bold text-ink-soft">
                {t(`map:${hint}`)}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}
