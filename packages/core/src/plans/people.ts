import { type Api, chat, type common, community, social } from "@tokuly/api";
import { isSecret } from "../chat/model";
import { accountOf } from "../chat/person";
import { everyPage } from "../query";
import { planKeys } from "./keys";
import type { PlanStart } from "./start";

/** Whom a plan started from a group or a community asks along: only friends can be asked. */
export interface StartPeople {
  /** The viewer's friends in it, filled in as the ones asked. */
  friends: common.UserSummary[];
  /** The members of a group who are no friends, for the form to name; a community has too many. */
  others: common.UserSummary[];
  /** Whether the plan's link can go to the group: into a secret talk the server can put nothing. */
  tellsGroup: boolean;
}

/** The most a new plan takes at once with its host (`plans_max_participants`). */
const MOST = 99;

/** The people behind `group` and `community` of a new plan's address; off without either. */
export const startPeople = (
  api: () => Api,
  { group, community: handle }: Pick<PlanStart, "group" | "community">,
  viewerId: string | undefined,
) => ({
  queryKey: planKeys.startPeople(group ?? "", handle ?? ""),
  queryFn: async (): Promise<StartPeople> => {
    if (handle)
      return { friends: await friendsInCommunity(api(), handle), others: [], tellsGroup: false };
    const [{ conversation }, members, friends] = await Promise.all([
      api().service(chat.ConversationService).getConversation({ conversationId: group }),
      everyPage(async (cursor) => {
        const { members, page } = await api()
          .service(chat.ConversationService)
          .listMembers({ conversationId: group, page: { cursor, limit: 100 } });
        return { items: members, next: page?.nextCursor };
      }),
      everyPage(async (cursor) => {
        const { friends, page } = await api()
          .service(social.FriendService)
          .listFriends({ page: { cursor, limit: 100 } });
        return { items: friends, next: page?.nextCursor };
      }),
    ]);
    const known = new Set(friends.map((friend) => friend.user?.id));
    const people = members.flatMap((member) => {
      const user = accountOf(member.user);
      return user && user.id !== viewerId && !user.deleted ? [user] : [];
    });
    return {
      friends: people.filter((user) => known.has(user.id)).slice(0, MOST),
      others: people.filter((user) => !known.has(user.id)),
      tellsGroup: conversation !== undefined && !isSecret(conversation),
    };
  },
  enabled: Boolean(group || handle),
});

async function friendsInCommunity(api: Api, handle: string): Promise<common.UserSummary[]> {
  const service = api.service(community.CommunityService);
  const { community: found } = await service.getCommunity({ communityId: handle });
  const { members } = await service.listMembers({
    communityId: found?.id,
    friendsOnly: true,
    page: { limit: MOST },
  });
  return members.flatMap(({ user }) => (user ? [user] : []));
}

const NAMED = 5;

/** The first of these names in one line, and how many more there are. */
export function namesInLine(
  names: readonly string[],
  { between, more }: { between: string; more(count: number): string },
): string {
  const left = names.length - NAMED;
  return [...names.slice(0, NAMED), ...(left > 0 ? [more(left)] : [])].join(between);
}
