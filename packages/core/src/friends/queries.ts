import { type federation, social } from "@tokuly/api";
import type { ClientSource } from "../query";
import { followKeys, friendKeys } from "./keys";

type Friends = ClientSource<typeof social.FriendService>;
type Follows = ClientSource<typeof social.FollowService>;
type Federation = ClientSource<typeof federation.FederationService>;

/**
 * How many wait for the viewer to answer their wish to follow, people here and accounts on other
 * servers together: they stand on one screen, and an unlock lets both in.
 */
export const followRequestCount = (follows: Follows, elsewhere: Federation) => ({
  queryKey: followKeys.incomingCount,
  queryFn: async () => {
    const [here, there] = await Promise.all([
      follows().listFollowRequests({
        direction: social.FollowRequestDirection.INCOMING,
        page: { limit: 1 },
      }),
      elsewhere().listRemoteFollowRequests({ page: { limit: 1 } }),
    ]);
    return here.incomingCount + there.total;
  },
});

/** How others may follow the viewer. */
export const followSettings = (follows: Follows) => ({
  queryKey: followKeys.settings,
  queryFn: () => follows().getFollowSettings({}),
});

/** Whether the viewer's account is locked (鍵アカウント): what it shares publicly reaches only its followers and friends. */
export const accountLocked = (follows: Follows) => ({
  ...followSettings(follows),
  staleTime: 60_000,
  select: ({ settings }: social.GetFollowSettingsResponse) => settings?.locked ?? false,
});

/** Query options of friends. Each app adds its hooks around them. */
export const friendQueries = {
  /** The viewer's friends, optionally filtered by name or handle. */
  list: (client: Friends, query = "") => ({
    queryKey: friendKeys.list(query),
    queryFn: () => client().listFriends({ query, page: { limit: 100 } }),
  }),

  /** The viewer's 親友: the ranked ones, closest first, then those they starred. */
  best: (client: Friends) => ({
    queryKey: friendKeys.best,
    queryFn: async () => (await client().listBestFriends({})).friends,
  }),

  /** What friends listen to right now, of those who share it. Nothing pushes it: who shows it asks again. */
  playing: (client: Friends) => ({
    queryKey: friendKeys.playing,
    queryFn: async () => (await client().listFriendsPlaying({})).friends,
  }),

  /** Friend requests waiting for the viewer's answer. */
  incoming: (client: Friends) => ({
    queryKey: friendKeys.incoming,
    queryFn: () =>
      client().listFriendRequests({ direction: social.FriendRequestDirection.INCOMING }),
  }),

  /** Friend requests the viewer sent that wait for an answer. */
  outgoing: (client: Friends) => ({
    queryKey: friendKeys.outgoing,
    queryFn: () =>
      client().listFriendRequests({ direction: social.FriendRequestDirection.OUTGOING }),
  }),

  /** People the viewer may know. */
  suggestions: (client: Friends) => ({
    queryKey: friendKeys.suggestionList(20),
    queryFn: () => client().listSuggestions({ limit: 20 }),
  }),

  /** The viewer's invite link. */
  invite: (client: Friends) => ({
    queryKey: friendKeys.invite,
    queryFn: () => client().getMyInvite({}),
  }),

  /** Whose an invite code is, and what the viewer is to them; works signed out. */
  resolvedInvite: (client: Friends, code: string) => ({
    queryKey: friendKeys.resolvedInvite(code),
    queryFn: () => client().resolveInvite({ code }),
    retry: false,
  }),
};
