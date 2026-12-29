/** The tabs of a box's inbox. By themselves: the web's address of the page reads them before the page is loaded. */
export const INBOX_TABS = ["inbox", "answered", "archived", "filtered"] as const;
export type InboxTab = (typeof INBOX_TABS)[number];
