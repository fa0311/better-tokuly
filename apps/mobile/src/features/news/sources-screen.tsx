import { shortAddress } from "@tokuly/core/hosts";
import * as WebBrowser from "expo-web-browser";
import { ExternalLink } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { EmptyState, NotRead, notRead, Row, Section } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { NS, useNewsSources } from "./data";
import { newsHref, SourceIcon } from "./parts";

/** `/news/sources`: where the articles come from. A source opens the list filtered to it. */
export function SourcesScreen() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const sources = useNewsSources();
  const list = sources.data?.sources ?? [];
  return (
    <ScrollView
      testID="news-sources"
      className="flex-1 bg-bg"
      contentContainerClassName="gap-2 px-4 pt-4 pb-12"
      refreshControl={<PullRefreshControl refresh={() => sources.refetch()} />}
    >
      <Text className="mb-2 px-1 text-sm leading-5 text-ink-soft">{t("sources.lead")}</Text>
      {notRead(sources) ? (
        <NotRead query={sources} namespace={NS} />
      ) : list.length === 0 ? (
        <EmptyState emoji="📡" title={t("sources.empty")} body={t("sources.emptyBody")} />
      ) : (
        <Section>
          {list.map((source) => (
            <Row
              key={source.id}
              testID={`news-source-${source.id}`}
              link={newsHref({ source: source.id }) as never}
              leading={
                <View className="size-11 items-center justify-center rounded-[14px] bg-surface-2">
                  <SourceIcon source={source} size={24} />
                </View>
              }
              title={source.name}
              below={
                <View className="flex-row flex-wrap items-center gap-1.5">
                  {source.language !== "" && (
                    <Text className="overflow-hidden rounded bg-surface-2 px-1 text-xs font-bold text-ink-soft uppercase">
                      {source.language}
                    </Text>
                  )}
                  <Text className="shrink text-sm text-ink-soft">
                    {shortAddress(source.siteUrl)}
                  </Text>
                </View>
              }
            >
              {/^https?:\/\//.test(source.siteUrl) && (
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={t("sources.openSite", { name: source.name })}
                  onPress={() => void WebBrowser.openBrowserAsync(source.siteUrl)}
                  className="size-9 items-center justify-center rounded-full"
                >
                  <ExternalLink size={16} color={colors["ink-soft"]} />
                </Pressable>
              )}
            </Row>
          ))}
        </Section>
      )}
    </ScrollView>
  );
}
