import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";
import { useTheme } from "#/lib/theme";
import { Button } from "./button";

/** The part of a TanStack `useInfiniteQuery` result that paging needs. */
export interface PagedQuery {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  /** The next page was asked for and did not come: the rows stay, `LoadMore` offers it again. */
  isFetchNextPageError?: boolean;
  fetchNextPage(): unknown;
}

/**
 * Reads the next page, unless there is none or it is on its way (a list's `onEndReached`). After
 * the next page failed it waits for the person (`LoadMore`'s "もう一度"): scrolling at the end of
 * the list does not ask again and again.
 */
export function loadMore(query: PagedQuery): void {
  if (query.hasNextPage && !query.isFetchingNextPage && !query.isFetchNextPageError)
    void query.fetchNextPage();
}

/**
 * After the last row of an infinite list, as the web's `LoadMore`. Under a list that reads on as
 * it scrolls (`onEndReached={() => loadMore(query)}`) it shows the next page coming; `button`
 * puts a "もっと見る" button there instead, for a list inside a page that scrolls as a whole.
 * `showEnd` says when the list is finished (for long feeds). A next page that failed says so
 * here with a "もう一度", under the rows that are already there: an error takes a list's place
 * only when nothing was read (`isLoadingError`, see `LoadFailed`).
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
  if (query.isFetchNextPageError && !query.isFetchingNextPage)
    return (
      <View testID={testID} className="items-center gap-2 py-3">
        <Text accessibilityRole="alert" className="px-6 text-center text-sm text-ink-soft">
          {t("state.moreFailed")}
        </Text>
        <Button
          center
          testID="load-more-retry"
          variant="secondary"
          size="sm"
          onPress={() => void query.fetchNextPage()}
        >
          {t("actions.retry")}
        </Button>
      </View>
    );
  if (button)
    return (
      <View className="items-center">
        <Button
          center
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
