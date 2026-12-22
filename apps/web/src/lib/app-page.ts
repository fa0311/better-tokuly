/**
 * The header on a page of the app itself (`/_app`, drawn in the browser: its HTML holds nobody's
 * data). The service worker keeps such pages, so that the installed app opens without a network
 * on a page it opened before (`sw/sw.ts`).
 */
export const APP_PAGE_HEADER = "x-tokuly-app-page";
