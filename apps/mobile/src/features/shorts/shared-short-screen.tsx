import { contextOfSearch, validateShortSearch } from "@tokuly/core/shorts";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { DarkStage } from "#/components/stage";
import { useShort } from "./data";
import { ShortsFeed } from "./feed";

/** A shared post goes first, whether or not it is in the for-you feed. */
export function SharedShortScreen({ id, via }: { id: string; via?: string }) {
  const { t } = useTranslation("shorts");
  const query = useShort(id);
  const context = contextOfSearch(validateShortSearch({ via }));
  const short = query.data;
  return (
    <DarkStage>
      {short && !short.viewer?.notInterested ? (
        <ShortsFeed context={context} pinned={short} />
      ) : (
        <View className="flex-1 justify-center">
          {notRead(query) ? (
            <NotRead query={query} namespace="shorts" />
          ) : (
            <EmptyState emoji="🫥" title={t("feed.gone")} body={t("feed.goneBody")} />
          )}
        </View>
      )}
    </DarkStage>
  );
}
