import { contextOfSearch, validateShortSearch } from "@tokuly/core/shorts";
import { View } from "react-native";
import { EmptyState, NotRead } from "#/components/page";
import { errorMessage, forAdults } from "#/lib/errors";
import { useShort } from "./data";
import { ShortsFeed } from "./feed";
import { FeedStage } from "./feed-stage";
import { ShortHeader } from "./short-header";
import { ToForYou } from "./to-for-you";

/** A shared post goes first, whether or not it is in the for-you feed. */
export function SharedShortScreen({ id, via }: { id: string; via?: string }) {
  const query = useShort(id);
  const context = contextOfSearch(validateShortSearch({ via }));
  const short = query.data;
  const forYou = <ToForYou />;
  return (
    <FeedStage>
      <ShortHeader context={context} />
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
    </FeedStage>
  );
}
