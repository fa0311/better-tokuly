import type { ReactNode } from "react";
import { LoadMore, type PagedQuery } from "#/components/load-more";
import { EmptyState, LoadFailed, Skeleton } from "#/components/page";
import { itemsOf, NS } from "../data";

/** A staff page's list: on its way, not read, empty, or its rows and the button for more. */
export function StaffList<T>({
  query,
  empty,
  testID,
  children,
}: {
  query: PagedQuery & {
    data: { pages: { items: T[] }[] } | undefined;
    isPending: boolean;
    isLoadingError: boolean;
    error: unknown;
    refetch(): unknown;
  };
  empty: { emoji: string; title: string; body?: string };
  testID: string;
  children(item: T): ReactNode;
}) {
  if (query.isPending) return <Skeleton className="h-32 w-full" />;
  if (query.isLoadingError)
    return (
      <LoadFailed
        testID={`${testID}-error`}
        error={query.error}
        namespace={NS}
        retry={() => void query.refetch()}
      />
    );
  const items = itemsOf(query.data);
  if (items.length === 0) return <EmptyState {...empty} />;
  return (
    <>
      {items.map(children)}
      <LoadMore query={query} button testID={`${testID}-more`} />
    </>
  );
}
