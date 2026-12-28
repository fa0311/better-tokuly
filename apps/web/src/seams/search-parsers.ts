import { parseLookback } from "@tokuly/core/lookback/address";
import { parseRecap } from "@tokuly/core/lookback/recap";
import { parseConversationSearch } from "#/features/chat/conversation-search";
import { parseDiscoverSearch } from "#/features/community/discover-search";
import { parseThreadSearch } from "#/features/community/thread-search";
import { validateBrowseSearch } from "#/features/emoji/browse-search";
import { parseFriendsSearch } from "#/features/friends/tabs";
import { parseMapSearch } from "#/features/map/map-search";
import { parseNotesSearch } from "#/features/notes/notes-search";
import { parseAssignmentsSearch } from "#/features/school/assignments-search";
import { parseDeviceSearch, parseTokenSearch } from "#/lib/link-secrets";

/**
 * For unit tests: what reads the query of a page, by its route. A route module loads its page and
 * cannot be imported in one, so the parser stands in a module of its own and is named here;
 * `published-pages.test.ts` holds that the route takes this one.
 */
export const SEARCH_PARSERS: Record<string, (search: Record<string, unknown>) => object> = {
  "/chat/$conversationId": parseConversationSearch,
  "/communities": parseDiscoverSearch,
  "/device": parseDeviceSearch,
  "/emoji": validateBrowseSearch,
  "/friends": parseFriendsSearch,
  "/g/$handle/t/$threadId": parseThreadSearch,
  "/lookback": (search) => parseLookback(search),
  "/map": parseMapSearch,
  "/notes": parseNotesSearch,
  "/recap": (search) => parseRecap(search),
  "/reset-password": parseTokenSearch,
  "/school/assignments": parseAssignmentsSearch,
  "/undo-email-change": parseTokenSearch,
  "/verify-email": parseTokenSearch,
};
