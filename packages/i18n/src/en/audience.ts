/** Who sees a thing: the one field that asks it, on every screen (`AudienceField`). */
export default {
  title: "Who can see it",
  /** Where a page asks it of several things. */
  titleOf: "Who can see {{what}}",
  who: {
    public: { label: "Everyone", hint: "Anyone can see it" },
    noFeed: {
      label: "Not in feeds",
      hint: "Anyone can see it, but it stays out of feeds and suggestions",
    },
    unlisted: { label: "Link only", hint: "Only people who have the link can see it" },
    followers: { label: "Followers", hint: "Your followers and friends can see it" },
    friendsOfFriends: {
      label: "Friends of friends",
      hint: "Your friends and their friends can see it",
    },
    friends: { label: "Friends", hint: "All of your friends can see it" },
    bestFriends: { label: "Best friends", hint: "Only your best friends can see it" },
    closeFriends: {
      label: "Close friends",
      hint: "Only people on the close friends list of your Friends screen can see it",
    },
    circle: {
      label: "List",
      hint: "Only people on the list you pick can see it. They don't see the list's name",
    },
    group: { label: "Group chat", hint: "Members of the group chat you pick can see it" },
    invited: { label: "Invited people", hint: "Only people who are invited can see it" },
    chosen: {
      label: "Chosen friends",
      hint: "Only the friends you choose can see it",
    },
    asker: { label: "Whoever asked", hint: "Only you and the person who asked can see it" },
    private: { label: "Only me", hint: "Only you can see it" },
  },
  list: {
    pick: "Which list?",
    none: "No lists yet. Make one on the friends screen!",
    missing: "The list you picked is gone. Pick another one",
  },
  people: { pick: "Choose friends", count: "{{count}} chosen" },
  locked:
    "Your account is locked, so even with Everyone or Link only, just your followers and friends can see it",
};
