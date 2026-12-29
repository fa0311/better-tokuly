import type { shorts } from "@tokuly/api";
import type { FeedContext } from "@tokuly/core/shorts";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import { Heading } from "#/components/block";
import { loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { useShortList } from "./data";
import { ShortGrid, watch } from "./grid";

/** The public remixes and duets made of a short (the web's `RemixesDialog`). */
export function RemixesSheet({ short, onClose }: { short: shorts.Short; onClose(): void }) {
  const { t } = useTranslation("shorts");
  const { height } = useWindowDimensions();
  const context: FeedContext = { kind: "remixes", key: short.shortId };
  const list = useShortList(context);
  const items = list.data?.pages.flatMap((page) => page.entries.map((entry) => entry.short)) ?? [];
  return (
    <Sheet visible onClose={onClose} testID="short-remixes">
      <View className="-mx-2" style={{ height: height * 0.6 }}>
        <View className="px-5 pb-2">
          <Heading>{t("remixes.title")}</Heading>
        </View>
        <ShortGrid
          shorts={items}
          onPress={(chosen) => {
            onClose();
            watch(context, chosen);
          }}
          onEnd={() => loadMore(list)}
          empty={
            notRead(list) ? (
              <NotRead query={list} namespace="shorts" />
            ) : (
              <EmptyState emoji="🎛️" title={t("remixes.empty")} />
            )
          }
        />
      </View>
    </Sheet>
  );
}
