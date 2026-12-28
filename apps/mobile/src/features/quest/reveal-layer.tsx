import { REVEAL_GLYPHS, REVEAL_MS } from "@tokuly/core/quest";
import { X } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeOut, ZoomIn } from "react-native-reanimated";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { useKeyboardVisible } from "#/components/keyboard";
import { useUrgentEnd, useWindowOver } from "#/components/toast";
import { celebrate } from "#/features/footprints/celebrate";
import { openHref } from "#/features/navigation/tabs-under";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { clearReveals, dismiss, type Shown, useReveals } from "./celebrate";
import { useLocalized } from "./data";
import { BadgeMedal, useBadgeName } from "./parts";

/** How far down the page the card stands: under the header and the toasts that come at the same time. */
const DOWN = 0.24;
/** Between the card and what is urgent above it. */
const URGENT_GAP = 8;

/**
 * Where the cards of `reveal()` are drawn, over every page. Only a card's buttons take a tap, and
 * it leaves by itself; it would cover what is under it all the same, so it does not come up while
 * the person writes or has a sheet open, and it stands under what is urgent, as a toast does.
 */
export function RevealLayer() {
  const { height } = useWindowDimensions();
  const next = useReveals((state) => state.queue[0]);
  const waiting = useReveals((state) => Math.max(0, state.queue.length - 1));
  const typing = useKeyboardVisible();
  const covered = useWindowOver();
  const urgent = useUrgentEnd();
  useEffect(() => clearReveals, []);

  // Once up it stays its time, whatever is opened meanwhile.
  const [up, setUp] = useState<number>();
  const nextId = next?.id;
  const busy = typing || covered;
  useEffect(() => {
    if (nextId !== undefined && !busy) setUp(nextId);
  }, [nextId, busy]);
  const shown = next && up === next.id ? next : undefined;

  useEffect(() => {
    if (!shown) return;
    celebrate(REVEAL_GLYPHS[shown.reveal.kind]);
    const timer = setTimeout(() => dismiss(shown.id), REVEAL_MS[shown.loud]);
    return () => clearTimeout(timer);
  }, [shown]);

  if (!shown) return null;
  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 items-center px-4"
      style={{
        top: Math.max(height * DOWN, urgent > 0 ? urgent + URGENT_GAP : 0),
        zIndex: 55,
        elevation: 11,
      }}
    >
      <RevealCard key={shown.id} shown={shown} waiting={waiting} />
    </View>
  );
}

function RevealCard({ shown, waiting }: { shown: Shown; waiting: number }) {
  const { t } = useTranslation("quest");
  const { colors } = useTheme();
  const { eyebrow, title, body, href, art, extra } = useCard(shown.reveal);
  return (
    <Animated.View
      testID="quest-reveal"
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      entering={ZoomIn.springify()}
      exiting={FadeOut}
      className="w-full max-w-80 items-center gap-2 rounded-[32px] bg-surface px-5 pt-6 pb-5"
      style={sticker(colors)}
    >
      <View className="absolute top-1.5 right-1.5">
        <IconButton
          testID="quest-reveal-close"
          label={t("celebrate.close")}
          icon={<X size={20} color={colors["ink-soft"]} />}
          onPress={() => dismiss(shown.id)}
        />
      </View>
      {art}
      <Text className="mt-2 text-xs font-black text-brand">{eyebrow}</Text>
      <Text className="text-center text-xl font-black text-ink">{title}</Text>
      {body ? <Text className="text-center text-sm font-bold text-ink-soft">{body}</Text> : null}
      {extra}
      {href && (
        <View>
          <Button
            testID="quest-reveal-open"
            size="sm"
            variant="lime"
            onPress={() => {
              dismiss(shown.id);
              openHref(href);
            }}
          >
            {t("celebrate.open")}
          </Button>
        </View>
      )}
      {waiting > 0 && (
        <Text className="text-xs font-bold text-ink-soft">
          {t("celebrate.more", { count: waiting })}
        </Text>
      )}
    </Animated.View>
  );
}

interface Card {
  eyebrow: string;
  title: string;
  body?: string;
  /** What "see it" opens. */
  href?: string;
  art: ReactNode;
  extra?: ReactNode;
}

/** What a card says and shows: the web's words (`features/quest/reveal-card.tsx` there). */
function useCard(item: Shown["reveal"]): Card {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const badgeName = useBadgeName();
  switch (item.kind) {
    case "badge": {
      const { badge } = item;
      const title = text(badge.title);
      return {
        eyebrow: t("celebrate.badge.eyebrow"),
        title: badgeName(badge),
        body: title ? t("celebrate.badge.title", { title }) : text(badge.description),
        href: `/quest/badges/${badge.key}`,
        art: <BadgeMedal badge={badge} owned size="lg" />,
      };
    }
    case "level":
      return {
        eyebrow: t("celebrate.level.eyebrow"),
        title: t("celebrate.level.title", { level: item.level }),
        href: "/quest",
        art: (
          <View className="size-24 items-center justify-center rounded-full border-2 border-ink bg-sun">
            <Text className="text-4xl font-black" style={{ color: INK_ON_BRIGHT }}>
              {item.level}
            </Text>
          </View>
        ),
        extra: <Gained coins={item.coins} />,
      };
    case "streak":
      return {
        eyebrow: t("celebrate.streak.eyebrow"),
        title: t("celebrate.streak.title", { count: item.days }),
        body: t("celebrate.streak.body", { name: item.friendName }),
        href: "/quest/streaks",
        art: <Art emoji="🔥" />,
      };
    case "claim":
      return {
        eyebrow: t("celebrate.claim.eyebrow"),
        title: text(item.mission.title),
        body: item.bonus && t("celebrate.claim.bonus"),
        art: <Art emoji={item.mission.emoji || "🎯"} />,
        extra: (
          <Gained
            coins={(item.reward?.coins ?? 0) + (item.bonus?.coins ?? 0)}
            xp={(item.reward?.xp ?? 0) + (item.bonus?.xp ?? 0)}
          />
        ),
      };
  }
}

function Art({ emoji }: { emoji: string }) {
  return (
    <Text importantForAccessibility="no" style={{ fontSize: 72, lineHeight: 90 }}>
      {emoji}
    </Text>
  );
}

/** The coins and XP that came with it. */
function Gained({ coins, xp = 0 }: { coins: number; xp?: number }) {
  const { t } = useTranslation("quest");
  if (coins <= 0 && xp <= 0) return null;
  return (
    <View className="flex-row items-center gap-3">
      {coins > 0 && (
        <Text className="font-black text-ink">🪙 +{coins.toLocaleString("en-US")}</Text>
      )}
      {xp > 0 && <Text className="font-black text-brand">{t("xp.plus", { xp })}</Text>}
    </View>
  );
}
