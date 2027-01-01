import type { quest } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import {
  badgeLines,
  fraction,
  isHiddenSecret,
  nextInLine,
  SHOWCASE_SIZE,
} from "@tokuly/core/quest";
import { router, Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card } from "#/components/card";
import { HeldBack, HeldScope, useHeld } from "#/components/held";
import { NotRead, notRead, Page } from "#/components/page";
import { ProgressBar } from "#/components/progress-bar";
import { Sortable } from "#/components/sortable";
import { coinsInHeader } from "#/features/wallet/balance-pill";
import { useBadgeChoices } from "./actions";
import { useBadgeCatalog, useLocalized, useUserBadges } from "./data";
import { BadgeMedal, RarityChip, TitlePill, useBadgeName } from "./parts";

/**
 * `/quest/badges`: the whole collection by family, with what the caller
 * shows on their profile. Tiers of one achievement sit side by side; what
 * is not earned yet is greyed with how far it is, and secret badges stay
 * question marks until they are earned.
 */
export function BadgesScreen() {
  const { t } = useTranslation(["quest", "common"]);
  const text = useLocalized();
  const query = useBadgeCatalog();
  const data = query.data;
  const mine = useUserBadges("");
  const { showcase } = useBadgeChoices();
  const badgeName = useBadgeName();

  if (notRead(query) || !data)
    return (
      <Page>
        <Stack.Screen options={coinsInHeader} />
        <NotRead query={query} namespace="quest" />
      </Page>
    );

  return (
    <Page testID="quest-badges-screen">
      <Stack.Screen options={coinsInHeader} />
      <HeldScope>
        <Card className="gap-2 p-4">
          <Heading level={1} testID="quest-badge-count">
            {t("badges.count", { owned: data.ownedCount, total: data.totalCount })}
          </Heading>
          <View className="flex-row items-center justify-between gap-3">
            <Text className="shrink text-xs font-black text-ink-soft">{t("badges.showcase")}</Text>
            <Pressable
              testID="quest-badges-edit"
              accessibilityRole="link"
              hitSlop={8}
              onPress={() => router.push("/quest/showcase")}
            >
              <Text className="text-sm font-black text-brand">{t("badges.editShowcase")}</Text>
            </Pressable>
          </View>
          {mine.isLoadingError ? (
            <NotRead query={mine} namespace="quest" compact />
          ) : mine.data?.showcase.length ? (
            // Held and dragged, the badges take the order the profile shows them in.
            <Sortable
              testID="quest-showcase"
              items={mine.data.showcase}
              getKey={(badge) => badge.key}
              columns={SHOWCASE_SIZE}
              onReorder={(badges) => showcase.mutate(badges.map((badge) => badge.key))}
            >
              {(badge) => (
                <View accessibilityLabel={badgeName(badge)} className="items-center">
                  <BadgeMedal badge={badge} owned size="sm" />
                </View>
              )}
            </Sortable>
          ) : mine.data ? (
            <Text className="text-sm font-bold text-ink-soft">{t("badges.showcaseEmpty")}</Text>
          ) : (
            <Waits for={mine} />
          )}
          {mine.data?.title && (
            <View className="flex-row">
              <TitlePill title={text(mine.data.title.text)} />
            </View>
          )}
        </Card>
        <HeldBack className="gap-4">
          {data.families.map((family) => (
            <Family key={family.key} family={family} />
          ))}
        </HeldBack>
      </HeldScope>
    </Page>
  );
}

/** How many lines the badges shown and the title take is not known before they are read. */
function Waits({ for: query }: { for: { isLoading: boolean } }) {
  useHeld(query);
  return null;
}

function Family({ family }: { family: quest.BadgeFamily }) {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  return (
    <Card className="gap-1 p-4">
      <Heading
        action={t("badges.familyCount", { owned: family.ownedCount, total: family.badges.length })}
      >
        {`${family.emoji} ${text(family.name)}`}
      </Heading>
      {badgeLines(family.badges).map((line) => (
        <Line key={line[0]?.key} line={line} />
      ))}
    </Card>
  );
}

/** One achievement: its tiers as medals, its name, and the way to the next tier. */
function Line({ line }: { line: quest.Badge[] }) {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const badgeName = useBadgeName();
  const next = nextInLine(line);
  if (!next) return null;
  const secret = isHiddenSecret(next);
  const ownedAll = line.every((badge) => badge.owned);
  const counted = next.target > 0n && !next.owned;
  const name = text(next.name) || t("badges.secretName");
  return (
    // Drawn by hand: every tier in it is a control of its own.
    <View className="flex-row items-center gap-3 py-2">
      <View className="flex-row gap-1.5">
        {line.map((badge) => (
          <Pressable
            key={badge.key}
            testID={`badge-${badge.key}`}
            accessibilityRole="button"
            accessibilityLabel={t(badge.owned ? "badges.openOwned" : "badges.openLocked", {
              name: badgeName(badge),
            })}
            onPress={() => router.push(`/quest/badges/${encodeURIComponent(badge.key)}`)}
          >
            <BadgeMedal badge={badge} size={line.length > 1 ? "sm" : "md"} />
          </Pressable>
        ))}
      </View>
      <View className="flex-1 gap-0.5">
        <View className="flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
          <Text className="shrink font-black text-ink">{name}</Text>
          {!secret && <RarityChip rarity={next.rarity} />}
        </View>
        <Text className="text-sm text-ink-soft">
          {secret ? t("badges.secretHint") : text(next.description)}
        </Text>
        {counted && (
          <View className="mt-1 flex-row items-center gap-2">
            <ProgressBar
              thin
              value={fraction(next.progress, next.target)}
              label={t("badges.progressLabel", { name })}
            />
            <Text className="text-xs font-black text-ink-soft">
              {formatNumber(i18n.language, Number(next.progress))} /{" "}
              {formatNumber(i18n.language, Number(next.target))}
            </Text>
          </View>
        )}
        {ownedAll && !secret && (
          <Text className="text-xs font-black text-success">{t("badges.complete")}</Text>
        )}
      </View>
    </View>
  );
}
