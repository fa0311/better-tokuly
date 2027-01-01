import { interestShare } from "@tokuly/core/news";
import { router } from "expo-router";
import { Flame, Heart, RotateCcw, ThumbsDown } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Panel } from "#/components/card";
import { ConfirmDialog } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { FillsDown, Held } from "#/components/held";
import { NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import { ProgressBar } from "#/components/progress-bar";
import { ScrollView } from "#/components/scroll-view";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { sticker, useTheme } from "#/lib/theme";
import {
  NS,
  useNewsTags,
  useNewsTrainingConsent,
  useResetInterests,
  useSetTrainingConsent,
} from "./data";
import { newsHref } from "./parts";

/**
 * `/news/interests`: what the recommendations are made of — the tags the
 * reader leans towards and away from, what is common right now — the
 * opt-in for training them, and starting them over.
 */
export function InterestsScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const tags = useNewsTags(30);
  const interests = tags.data?.interests ?? [];
  const avoided = tags.data?.avoided ?? [];
  const popular = tags.data?.popular ?? [];
  return (
    <ScrollView
      testID="news-interests"
      className="flex-1 bg-bg"
      contentContainerClassName="gap-6 px-4 pt-4 pb-12"
      refreshControl={<PullRefreshControl refresh={() => tags.refetch()} />}
    >
      <FillsDown>
        <Text className="px-1 text-sm leading-5 text-ink-soft">{t("interests.lead")}</Text>
        {notRead(tags) ? (
          <NotRead
            query={tags}
            namespace={NS}
            loading={
              <Held>
                <Spinner />
              </Held>
            }
          />
        ) : (
          <>
            <Group
              title={t("interests.liked")}
              icon={<Heart size={20} color={colors["word-pink"]} fill={colors["word-pink"]} />}
              empty={t("interests.likedEmpty")}
            >
              {interests.map((interest) => (
                <ScoreRow
                  key={interest.tag}
                  tag={interest.tag}
                  score={interest.score}
                  tone="lime"
                />
              ))}
            </Group>
            <Group
              title={t("interests.avoided")}
              icon={<ThumbsDown size={20} color={colors["word-coral"]} />}
              empty={t("interests.avoidedEmpty")}
            >
              {avoided.map((interest) => (
                <ScoreRow
                  key={interest.tag}
                  tag={interest.tag}
                  score={interest.score}
                  tone="danger"
                />
              ))}
            </Group>
            {popular.length > 0 && (
              <View className="gap-2">
                <Heading icon={<Flame size={20} color={colors["word-coral"]} />}>
                  {t("interests.popular")}
                </Heading>
                <View className="flex-row flex-wrap gap-2">
                  {popular.map((entry) => (
                    <Pressable
                      key={entry.tag}
                      testID={`news-popular-${entry.tag}`}
                      accessibilityRole="link"
                      onPress={() => router.push(newsHref({ tag: entry.tag }) as never)}
                      className="h-9 max-w-full flex-row items-center gap-1.5 rounded-full bg-surface px-3.5"
                      style={sticker(colors, "sm")}
                    >
                      <Text numberOfLines={1} className="shrink text-sm font-bold text-ink">
                        #{entry.tag}
                      </Text>
                      <Text className="text-xs text-ink-faint">{entry.articleCount}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
            <TrainingConsent />
            <Reset />
          </>
        )}
      </FillsDown>
    </ScrollView>
  );
}

/** Letting the reader's clicks train the recommendations: off until turned on. */
function TrainingConsent() {
  const { t } = useTranslation(NS);
  const consent = useNewsTrainingConsent();
  const change = useSetTrainingConsent();
  if (notRead(consent)) return <NotRead compact query={consent} namespace={NS} loading={null} />;
  if (!consent.data) return null;
  return (
    <Section>
      <SwitchRow
        testID="news-training"
        label={t("interests.training")}
        hint={t("interests.trainingHint")}
        value={change.isPending ? (change.variables ?? consent.data.enabled) : consent.data.enabled}
        disabled={change.isPending}
        onChange={(enabled) => change.mutate(enabled)}
      />
    </Section>
  );
}

/** Starting the recommendations over, after a question that also asks about the reads. */
function Reset() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [asking, setAsking] = useState(false);
  const [clearHistory, setClearHistory] = useState(false);
  const reset = useResetInterests();
  return (
    <Panel className="items-start gap-3">
      <View>
        <Heading level={3}>{t("interests.resetTitle")}</Heading>
        <Text className="text-sm leading-5 text-ink-soft">{t("interests.resetLead")}</Text>
      </View>
      <Button
        testID="news-reset"
        variant="secondary"
        icon={<RotateCcw size={16} color={colors.ink} />}
        onPress={() => setAsking(true)}
      >
        {t("interests.reset")}
      </Button>
      <ConfirmDialog
        testID="news-reset-sheet"
        open={asking}
        onOpenChange={setAsking}
        title={t("interests.resetConfirmTitle")}
        description={t("interests.resetConfirmBody")}
        confirmLabel={t("interests.reset")}
        danger
        send={() => reset.mutateAsync(clearHistory)}
      >
        <SwitchRow
          testID="news-reset-history"
          label={t("interests.clearHistory")}
          hint={t("interests.clearHistoryHint")}
          value={clearHistory}
          onChange={setClearHistory}
        />
      </ConfirmDialog>
    </Panel>
  );
}

function Group({
  title,
  icon,
  empty,
  children,
}: {
  title: string;
  icon: ReactNode;
  empty: string;
  children: ReactNode[];
}) {
  return (
    <View className="gap-2">
      <Heading icon={icon}>{title}</Heading>
      {children.length === 0 ? (
        <Text className="px-1 text-sm leading-5 text-ink-soft">{empty}</Text>
      ) : (
        <Section>{children}</Section>
      )}
    </View>
  );
}

/** A tag with a bar for how strongly the reader leans towards (or away from) it. */
function ScoreRow({ tag, score, tone }: { tag: string; score: number; tone: "lime" | "danger" }) {
  const { t } = useTranslation(NS);
  const share = interestShare(score);
  return (
    <Row
      testID={`news-interest-${tag}`}
      accessibilityLabel={`#${tag} ${t("interests.strength", { percent: Math.round(share * 100) })}`}
      link={newsHref({ tag }) as never}
      title={`#${tag}`}
      below={
        <View className="flex-row pt-1.5">
          <ProgressBar
            tone={tone}
            label={t("interests.strength", { percent: Math.round(share * 100) })}
            value={Math.max(0.06, share)}
          />
        </View>
      }
    />
  );
}
