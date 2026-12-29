import { contextOfSearch, validateShortSearch } from "@tokuly/core/shorts";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, NotRead } from "#/components/page";
import { DarkStage } from "#/components/stage";
import { openTab } from "#/features/navigation/tabs-under";
import { errorMessage, forAdults } from "#/lib/errors";
import { useShort } from "./data";
import { ShortsFeed } from "./feed";

/** A shared post goes first, whether or not it is in the for-you feed. */
export function SharedShortScreen({ id, via }: { id: string; via?: string }) {
  const { t } = useTranslation("shorts");
  const query = useShort(id);
  const context = contextOfSearch(validateShortSearch({ via }));
  const short = query.data;
  const forYou = (
    <Button variant="lime" onPress={() => openTab("shorts?section=shorts")}>
      {t("feed.toForYou")}
    </Button>
  );
  return (
    <DarkStage>
      {short && !short.viewer?.notInterested ? (
        <ShortsFeed context={context} pinned={short} />
      ) : (
        <View className="flex-1 justify-center">
          {forAdults(query.error) ? (
            <EmptyState
              alert
              emoji="🔞"
              title={errorMessage(query.error, { namespace: "shorts" })}
              action={forYou}
            />
          ) : (
            <NotRead query={query} namespace="shorts" gone={forYou} />
          )}
        </View>
      )}
    </DarkStage>
  );
}
