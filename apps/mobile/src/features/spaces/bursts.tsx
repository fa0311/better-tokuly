import { errorReason } from "@tokuly/api";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Easing, Text, View } from "react-native";
import { toast } from "#/components/toast";
import { recordEmojiUse } from "#/features/emoji/data";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { QuickReactions } from "#/features/emoji/quick-reactions";
import { useLiveliness } from "#/features/settings/preferences";
import { errorMessage } from "#/lib/errors";
import { spaceClient } from "./data";
import { emitBurst, newBurstNonce, onBurst } from "./reactions";

/** The emoji a tap away in a room. */
/** A room takes any emoji, custom ones too (`:name:`). */
export const ROOM_EMOJI = {} as const;

/** At most this many float at once; the oldest give way. */
const MAX_FLOATING = 12;

interface Floating {
  key: number;
  emoji: string;
  /** Where along the bottom it rises from, 0–1. */
  lane: number;
}

/** One emoji rising and fading out; with motion off it stands in its place for a moment instead. */
function Rising({ emoji, lane, onDone }: { emoji: string; lane: number; onDone(): void }) {
  const progress = useRef(new Animated.Value(0)).current;
  const emojiText = useEmojiText();
  const moves = useLiveliness() > 0;
  // Started once: a new `onDone` from the next render must not start it over.
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => done.current());
  }, [progress]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        bottom: 0,
        right: `${8 + lane * 30}%`,
        opacity: progress.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, moves ? -260 : 0],
            }),
          },
        ],
      }}
    >
      {/* A custom emoji is drawn as its picture. */}
      <Text style={{ fontSize: 32 }}>{emojiText(emoji, 32)}</Text>
    </Animated.View>
  );
}

/** The bursts of everyone in the room (the person's own included), rising over the room. */
export function BurstLayer({ spaceId }: { spaceId: string }) {
  const [floating, setFloating] = useState<Floating[]>([]);
  const next = useRef(0);
  useEffect(
    () =>
      onBurst((burst) => {
        if (burst.spaceId !== spaceId) return;
        const key = next.current++;
        setFloating((list) => [
          ...list.slice(-(MAX_FLOATING - 1)),
          { key, emoji: burst.emoji, lane: Math.random() },
        ]);
      }),
    [spaceId],
  );
  return (
    <View pointerEvents="none" className="absolute right-0 bottom-28 left-0 h-72">
      {floating.map((item) => (
        <Rising
          key={item.key}
          emoji={item.emoji}
          lane={item.lane}
          onDone={() => setFloating((list) => list.filter((other) => other.key !== item.key))}
        />
      ))}
    </View>
  );
}

/** Sends an emoji into the room; the person's own burst rises at once, the others get it over realtime. */
export function sendBurst(spaceId: string, emoji: string): void {
  emitBurst({ spaceId, emoji });
  spaceClient()
    .sendReaction({ spaceId, emoji, nonce: newBurstNonce() })
    .catch((error: unknown) => {
      // Sent faster than the room takes them: the burst simply does not travel.
      if (errorReason(error) !== "RATE_LIMITED")
        toast.error(errorMessage(error, { namespace: "spaces" }));
    });
}

/** The row of emoji to send (the app's reaction row: the person's deck), and `onMore` for any other. */
export function EmojiRow({
  spaceId,
  onSent,
  onMore,
}: {
  spaceId: string;
  onSent?(): void;
  onMore(): void;
}) {
  const { t } = useTranslation("spaces");
  return (
    <View testID="spaces-emoji-row">
      <QuickReactions
        offer={ROOM_EMOJI}
        label={(emoji) => t("room.react", { emoji })}
        onPick={(emoji) => {
          recordEmojiUse([emoji]);
          sendBurst(spaceId, emoji);
          onSent?.();
        }}
        onMore={onMore}
      />
    </View>
  );
}
