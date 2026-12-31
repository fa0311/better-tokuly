import { useInfiniteQuery } from "@tanstack/react-query";
import { promptQueries } from "@tokuly/core/ask";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { FillsDown, Held } from "#/components/held";
import { LoadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { NotRead, notRead, Spinner } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { promptClient } from "./data";
import { PromptCard } from "./prompt-card";

/**
 * `/ask/prompts`: お題. The prompts friends are collecting responses for,
 * and the viewer's own, with making a new one.
 */
export function PromptsScreen() {
  const { t } = useTranslation("ask");
  const friends = useInfiniteQuery(promptQueries.friends(promptClient));
  const mine = useInfiniteQuery(promptQueries.of(promptClient, ""));
  const friendPrompts = friends.data?.pages.flatMap((page) => page.prompts) ?? [];
  const myPrompts = mine.data?.pages.flatMap((page) => page.prompts) ?? [];
  const create = () => router.push("/ask/new-prompt");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <NewButton testID="prompts-create" onPress={create}>
        {t("prompts.create")}
      </NewButton>
      <ScrollView
        testID="ask-prompts"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        refreshControl={
          <PullRefreshControl
            refresh={async () => {
              await Promise.all([friends.refetch(), mine.refetch()]);
            }}
          />
        }
      >
        <FillsDown>
          <Text className="px-1 text-sm text-ink-soft">{t("prompts.lead")}</Text>

          <View className="gap-3">
            <Heading>{t("prompts.friends")}</Heading>
            {notRead(friends) ? (
              <NotRead
                query={friends}
                compact
                loading={
                  <Held>
                    <Spinner />
                  </Held>
                }
              />
            ) : friendPrompts.length === 0 ? (
              <Text className="rounded-card bg-surface px-4 py-6 text-center text-sm font-bold text-ink-soft">
                {`🍃 ${t("prompts.friendsEmpty")}`}
              </Text>
            ) : (
              <>
                {friendPrompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
                <LoadMore button query={friends} />
              </>
            )}
          </View>
          <View className="gap-3">
            <Heading>{t("prompts.mine")}</Heading>
            {notRead(mine) ? (
              <NotRead query={mine} compact />
            ) : myPrompts.length === 0 ? (
              <Nothing of="prompts" runs={{ prompt: create }} />
            ) : (
              <>
                {myPrompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} mine />
                ))}
                <LoadMore button query={mine} />
              </>
            )}
          </View>
        </FillsDown>
      </ScrollView>
    </SafeAreaView>
  );
}
