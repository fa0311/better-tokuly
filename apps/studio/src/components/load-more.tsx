import { useTranslation } from "react-i18next";
import { Button } from "./button";

/** The way to the next page of a list, below what is there; gone once there is none. */
export function LoadMore({
  query,
}: {
  query: { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage(): unknown };
}) {
  const { t } = useTranslation("common");
  if (!query.hasNextPage) return null;
  return (
    <Button
      variant="ghost"
      size="sm"
      className="mx-auto mt-2 flex"
      loading={query.isFetchingNextPage}
      onClick={() => void query.fetchNextPage()}
    >
      {t("actions.more")}
    </Button>
  );
}
