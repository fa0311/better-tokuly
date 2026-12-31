export const NEWS_TABS = ["sources", "article"] as const;
export type NewsTab = (typeof NEWS_TABS)[number];

/** What the staff page shows, as kept in the address: `/admin/news?tab=article`. */
export interface NewsAdminSearch {
  tab?: NewsTab;
}

export function validateNewsAdminSearch(search: Record<string, unknown>): NewsAdminSearch {
  return { tab: NEWS_TABS.find((tab) => tab === search.tab) };
}
