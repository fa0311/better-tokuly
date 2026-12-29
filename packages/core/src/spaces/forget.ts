import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import type { spaces } from "@tokuly/api";
import { changePages, forgetQueries, pushTo, pushToAll, withoutUser } from "../query";
import { spacesKeys } from "./keys";
import type { ParticipantPage } from "./queries";
import { placesWithout } from "./together";

/**
 * A friendship ended: they leave the places shown as open now at once, and
 * rooms shared with friends, those of groups too, and who of the viewer's friends is
 * inside, are read again.
 */
export function forgetUserSpaces(queryClient: QueryClient, userId: string): Promise<void> {
  pushTo<spaces.TogetherPlace[]>(queryClient, spacesKeys.together, (places) =>
    placesWithout(places, userId),
  );
  return forgetQueries(queryClient, [
    spacesKeys.lists,
    spacesKeys.together,
    spacesKeys.groupRooms,
    ["spaces", "space"],
    spacesKeys.everyGroupRoom,
  ]);
}

/**
 * The viewer blocked them: a block also takes them out of the viewer's rooms
 * on the server, so they leave every loaded list of people inside at once,
 * and the lists are read again.
 */
export function forgetBlockedUserSpaces(queryClient: QueryClient, userId: string): Promise<void> {
  pushToAll<InfiniteData<ParticipantPage>>(queryClient, ["spaces", "participants"], (data) =>
    changePages(data, "participants", (participants) => withoutUser(participants, userId)),
  );
  return forgetQueries(queryClient, [["spaces", "participants"]]);
}
