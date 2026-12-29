import type { common } from "@tokuly/api";
import * as v from "valibot";
import { groupMembersRule, groupNameRule } from "./rules";

/**
 * The one form a group is made with, as both apps fill it in. A たまり場 is a group made with
 * everything here on (`docs/domains/spaces.md`); each switch is any group's, and can be changed later.
 */

/** What only the owner of a group sets, in the order of the form and of the group's page. */
export const OWNERS_SWITCHES = [
  {
    key: "asksFirst",
    label: "group.switches.asksFirst",
    hint: "group.switches.asksFirstHint",
  },
  {
    key: "linksForFriends",
    label: "group.switches.linksForFriends",
    hint: "group.switches.linksForFriendsHint",
  },
  {
    key: "ownerCanClose",
    label: "group.switches.ownerCanClose",
    hint: "group.switches.ownerCanCloseHint",
  },
] as const;

export type OwnersSwitch = (typeof OWNERS_SWITCHES)[number]["key"];

/** Whether members invite, in words: where the group does not ask first, any member adds friends, and only links are meant. */
export const membersCanInviteWords = (asksFirst: boolean) =>
  asksFirst
    ? ({
        label: "group.switches.membersCanInvite",
        hint: "group.switches.membersCanInviteHint",
      } as const)
    : ({ label: "invite.membersCan", hint: "group.switches.membersCanLinkHint" } as const);

export interface GroupDraft extends Record<OwnersSwitch, boolean> {
  name: string;
  /** One emoji, shown where the group has no icon; empty for none. */
  emoji: string;
  membersCanInvite: boolean;
  members: common.UserSummary[];
}

export const TOGETHER_EMOJI = "🛋️";

/** The form as it opens: for a talk of several people, or `together` for a place to be together in. */
export const newGroupDraft = (
  together: boolean,
  members: common.UserSummary[] = [],
): GroupDraft => ({
  name: "",
  emoji: together ? TOGETHER_EMOJI : "",
  membersCanInvite: together,
  asksFirst: together,
  linksForFriends: together,
  ownerCanClose: together,
  members,
});

/**
 * Who a new group starts with. In one that asks first the owner may be alone for a while: whoever is
 * asked has yet to answer.
 */
export const newGroupMembersRule = (room: number, asksFirst: boolean) =>
  groupMembersRule<common.UserSummary>(room, asksFirst ? 0 : 1);

/** `CreateGroup` of what was filled in. */
export const createGroupRequest = (
  { name, members, ...settings }: GroupDraft,
  iconAssetId = "",
) => ({
  ...settings,
  name: v.parse(groupNameRule, name),
  memberIds: members.map(({ id }) => id),
  iconAssetId,
});
