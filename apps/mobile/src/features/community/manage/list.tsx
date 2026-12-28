import type { ReactNode } from "react";
import { LoadMore, type PagedQuery } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Skeleton } from "#/components/page";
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
  if (notRead(query))
    return (
      <NotRead
        query={query}
        loading={<Skeleton className="h-32 w-full" />}
        testID={`${testID}-error`}
        namespace={NS}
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
