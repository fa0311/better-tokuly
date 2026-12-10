import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import { api } from "#/lib/api";

/** Strings of this area (`@tokuly/i18n`). */
export const NS = "announcements";

/** The update log's read side lives in the admin domain's AnnouncementService. */
const announcementClient = () => api().service(admin.AnnouncementService);

/**
 * The categories an announcement can carry, in the order the filter shows them (as on the
 * web): UPDATE, EVENT, MAINTENANCE, IMPORTANT.
 */
export const ANNOUNCEMENT_CATEGORIES = [
  admin.AnnouncementCategory.UPDATE,
  admin.AnnouncementCategory.EVENT,
  admin.AnnouncementCategory.MAINTENANCE,
  admin.AnnouncementCategory.IMPORTANT,
] as const;

/** The category a link's `?category=` names, or none: an unknown one shows every announcement. */
export function parseCategory(value: string | undefined): admin.AnnouncementCategory | undefined {
  const number = Number(value);
  return ANNOUNCEMENT_CATEGORIES.find((category) => category === number);
}

/** Translation key (in the `announcements` namespace) of a category's name. */
export const categoryKey = (category: admin.AnnouncementCategory) =>
  `categories.${admin.AnnouncementCategory[category] ?? "UPDATE"}`;

/** Published announcements in the reader's language, pinned ones first, a page at a time. */
export const useAnnouncements = (language: string, category?: admin.AnnouncementCategory) =>
  useInfiniteQuery({
    queryKey: ["admin", "announcements", "published", language, category ?? 0],
    queryFn: ({ pageParam }) =>
      announcementClient().listAnnouncements({
        page: { cursor: pageParam, limit: 20 },
        locale: language,
        category,
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });

/** One published announcement in the reader's language. */
export const useAnnouncement = (language: string, announcementId: string) =>
  useQuery({
    queryKey: ["admin", "announcements", "published", language, "detail", announcementId],
    queryFn: () => announcementClient().getAnnouncement({ id: announcementId, locale: language }),
  });
