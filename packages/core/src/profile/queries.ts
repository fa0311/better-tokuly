import { identity } from "@tokuly/api";
import type { ClientSource } from "../query";
import { profileKeys } from "./keys";

/** A person's profile by handle: who they are, how the viewer is connected, the domains' cards. */
export function profileQuery(client: ClientSource<typeof identity.ProfileService>, handle: string) {
  return {
    queryKey: profileKeys.profile(handle),
    queryFn: () => client().getProfile({ by: { case: "handle", value: handle } }),
  };
}

/** Who the person with an ID is, for a page whose address names them by it. */
export function personQuery(client: ClientSource<typeof identity.ProfileService>, userId: string) {
  return {
    queryKey: profileKeys.byId(userId),
    queryFn: () => client().getProfile({ by: { case: "userId", value: userId } }),
    retry: false,
  };
}

/** How the viewer stands to the profile's person. */
export function relationshipOf(profile: Pick<identity.Profile, "relationship"> | undefined) {
  return {
    isSelf: profile?.relationship === identity.Relationship.SELF,
    isFriend: profile?.relationship === identity.Relationship.FRIENDS,
  };
}
