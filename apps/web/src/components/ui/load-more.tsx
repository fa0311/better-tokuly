import { useEffect, useRef } from "react";
import { useTranslation } from "#/lib/use-translation";
import { Button } from "./button";
import { Spinner } from "./spinner";

/** The part of a TanStack `useInfiniteQuery` result that paging needs. */
export interface PagedQuery {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError?: boolean;
  fetchNextPage(): unknown;
}

/**
 * Put this after the last row of an infinite list: it loads the next page
 * when it scrolls into view and says so when the list is finished. A page that
 * failed is asked for again by the person, never by itself.
 */
export function LoadMore({
  query,
  showEnd,
}: {
  query: PagedQuery /** Show the "you reached the end" line (for long feeds). */;
  showEnd?: boolean;
}) {
  const { t } = useTranslation("common");
  const sentinel = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const failed = query.isFetchNextPageError && !isFetchingNextPage;

  useEffect(() => {
    const element = sentinel.current;
    if (!element || !hasNextPage || isFetchingNextPage || failed) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fetchNextPage();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, failed, fetchNextPage]);

  if (!hasNextPage)
    return showEnd ? (
      <p className="py-6 text-center text-sm font-bold text-ink-faint">{t("state.endOfList")}</p>
    ) : null;
  if (failed)
    return (
      <div className="flex flex-col items-center gap-2 py-4" role="alert">
        <p className="text-center text-sm font-bold text-ink-soft">{t("state.moreFailed")}</p>
        <Button size="sm" variant="secondary" onClick={() => void fetchNextPage()}>
          {t("actions.retry")}
        </Button>
      </div>
    );
  return (
    <div ref={sentinel} className="grid h-16 place-items-center" aria-busy={isFetchingNextPage}>
      {isFetchingNextPage && <Spinner className="size-6 text-ink-faint" />}
    </div>
  );
}
