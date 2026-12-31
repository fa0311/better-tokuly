import type { ask } from "@tokuly/api";
import { promptTimeLeft } from "@tokuly/core/ask";
import { compactDuration } from "@tokuly/core/format";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Chip } from "#/components/card";
import { UserFace, UserName } from "#/components/identity";
import { Row } from "#/components/page";

/** "あと3時間" while a prompt takes responses, "しめきり" afterwards. */
export function PromptState({ prompt }: { prompt: ask.Prompt }) {
  const { t, i18n } = useTranslation("ask");
  const left = promptTimeLeft(prompt);
  return left > 0 ? (
    <Chip tone="lime">{t("prompts.closesIn", { time: compactDuration(i18n.language, left) })}</Chip>
  ) : (
    <Chip tone="gray">{t("prompts.closed")}</Chip>
  );
}

/**
 * A prompt in a list: its question, whose it is, and what waits behind it
 * (the viewer's own: how many responses, new and published). Opens the
 * prompt's page.
 */
export function PromptCard({ prompt, mine }: { prompt: ask.Prompt; mine?: boolean }) {
  const { t } = useTranslation("ask");
  return (
    <Row
      card
      testID={`prompt-card-${prompt.id}`}
      onPress={() => router.push(`/ask/p/${prompt.id}`)}
      leading={
        <View className="size-12 items-center justify-center rounded-2xl border-2 border-ink bg-sun">
          <Text className="text-2xl">{prompt.emoji || "💭"}</Text>
        </View>
      }
      title={prompt.text}
      whole
      below={
        <View className="flex-row flex-wrap items-center gap-1.5">
          {!mine && prompt.owner && (
            <View className="flex-row items-center gap-1">
              <UserFace user={prompt.owner} size="xs" />
              <View className="max-w-32">
                <UserName user={prompt.owner} size="xs" className="font-bold text-ink-soft" />
              </View>
            </View>
          )}
          <PromptState prompt={prompt} />
          {mine ? (
            <>
              <Text className="text-xs font-bold text-ink-soft">
                {t("prompts.responses", { count: prompt.responseCount })}
              </Text>
              {prompt.publishedCount > 0 && (
                <Text className="text-xs font-bold text-ink-soft">
                  {t("prompts.published", { count: prompt.publishedCount })}
                </Text>
              )}
              {/* After the others: it goes once they were seen. */}
              {prompt.unseenCount > 0 && (
                <Chip tone="pink">{t("prompts.unseen", { count: prompt.unseenCount })}</Chip>
              )}
            </>
          ) : prompt.responded ? (
            <Chip>{`✅ ${t("prompts.responded")}`}</Chip>
          ) : (
            prompt.canRespond && <Chip tone="brand">{t("prompts.respond")}</Chip>
          )}
        </View>
      }
    />
  );
}
