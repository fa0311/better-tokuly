import * as WebBrowser from "expo-web-browser";
import { WEB_URL } from "#/lib/config";

/** The operator's documents: their pages on the web, by their name in `mobile:settings`. */
const PAGES = { terms: "/terms", privacyPolicy: "/privacy", rules: "/rules" } as const;
export type LegalDocument = keyof typeof PAGES;
export const LEGAL_DOCUMENTS = Object.keys(PAGES) as LegalDocument[];

/** Opens one in the in-app browser, over the screen: closing it returns to what was typed. */
export function openLegal(document: LegalDocument): void {
  void WebBrowser.openBrowserAsync(`${WEB_URL}${PAGES[document]}`);
}
