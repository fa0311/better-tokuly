import { answers, onlyOn } from "../answers";

/** What friends says (`../answers`). */
export const FRIENDS_ANSWERS = answers("follows", {
  "circles:toast.saved": "done",
  "circles:toast.created": "done",
  "circles:toast.added": "done",
  "circles:toast.removedMember": "done",
  "circles:toast.deleted": "done",
  "toast.requested": "done",
  "toast.followed": "done",
  "toast.withdrawn": "done",
  "toast.unfollowed": "done",
  "toast.removed": "done",
  "requests.approved": "done",
  "requests.declined": "done",
  "settings.lockedToast": "done",
  "settings.approvingToast": "done",
  "settings.unlockedToast": "done",
  "friends:toast.accepted": "done",
  "friends:toast.sent": "done",
  "friends:toast.cancelled": "done",
  "friends:toast.removed": "done",
  "friends:toast.blocked": "done",
  ...onlyOn("web", "the app does not mute someone followed", {
    "toast.muted": "done",
    "toast.unmuted": "done",
  }),
});
