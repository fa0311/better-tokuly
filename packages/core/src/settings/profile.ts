import type { identity } from "@tokuly/api";

/** What is typed in the form of the profile. */
export interface ProfileValues {
  displayName: string;
  handle: string;
  bio: string;
  schoolName: string;
}

const differs = (text: string, saved: string) => (text !== saved ? text : undefined);

/**
 * What differs from the saved profile, trimmed as the server stores it. The school is read apart from the account and may
 * arrive after the form was touched, so it counts only once it was edited (`schoolEdited`).
 */
export function profileChanges(
  value: ProfileValues,
  me: identity.Me,
  savedSchool: string,
  schoolEdited: boolean,
): Partial<ProfileValues> {
  return {
    displayName: differs(value.displayName.trim(), me.user?.displayName ?? ""),
    handle: differs(value.handle, me.user?.handle ?? ""),
    bio: differs(value.bio.trim(), me.bio),
    schoolName: schoolEdited ? differs(value.schoolName.trim(), savedSchool) : undefined,
  };
}
