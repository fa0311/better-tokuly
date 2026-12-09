import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";
import { Button } from "./button";

/** The part of a TanStack `useInfiniteQuery` result that paging needs. */
export interface PagedQuery {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage(): unknown;
}

/** Reads the next page, unless there is none or it is on its way (a list's `onEndReached`). */
export function loadMore(query: PagedQuery): void {
  if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
}

/**
 * After the last row of an infinite list, as the web's `LoadMore`. Under a list that reads on as
 * it scrolls (`onEndReached={() => loadMore(query)}`) it shows the next page coming; `button`
 * puts a "もっと見る" button there instead, for a list inside a page that scrolls as a whole.
 * `showEnd` says when the list is finished (for long feeds).
 */
export function LoadMore({
  query,
  button,
  showEnd,
  testID,
}: {
  query: PagedQuery;
  button?: boolean;
  showEnd?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  if (!query.hasNextPage)
    return showEnd ? (
      <Text className="py-6 text-center text-sm font-bold text-ink-faint">
        {t("state.endOfList")}
      </Text>
    ) : null;
  if (button)
    return (
      <View className="items-center">
        <Button
          testID={testID}
          variant="ghost"
          loading={query.isFetchingNextPage}
          onPress={() => loadMore(query)}
        >
          {t("actions.more")}
        </Button>
      </View>
    );
  return (
    <View testID={testID} className="h-16 items-center justify-center">
      {query.isFetchingNextPage && <ActivityIndicator color={colors["ink-faint"]} />}
    </View>
  );
}
