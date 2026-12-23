import { community, toMillis } from "@tokuly/api";
import { assignableRoles, can, isMember, parseTags } from "./model";

/**
 * What the staff can do to a member, a thread or a reply, for the menus of every app: only what
 * the server lets the viewer do (its `viewer` blocks and permissions), and never on someone they
 * may not act on. The server decides; this keeps impossible entries out of a menu.
 */

const P = community.Permission;

/** How long a member is timed out, in seconds. */
export const TIMEOUTS = [600, 3600, 86_400, 7 * 86_400, 28 * 86_400] as const;
export const TIMEOUT_DEFAULT = 3600;
/** How long a ban lasts, in seconds; 0 is for good. */
export const BAN_LENGTHS = [0, 86_400, 7 * 86_400, 30 * 86_400] as const;
export const BAN_DEFAULT = 0;

type Viewed = Pick<community.Community, "viewer">;

export type MemberAction =
  | { kind: "role"; role: community.MemberRole }
  | { kind: "transfer" | "timeout" | "clearTimeout" | "remove" | "ban" };

/** When a member's timeout ends (epoch ms), or 0 when none is running. */
export function memberTimeoutMs(
  member: Pick<community.Member, "timeoutUntil">,
  nowMs: number,
): number {
  const until = member.timeoutUntil ? toMillis(member.timeoutUntil) : 0;
  return until > nowMs ? until : 0;
}

/** What the viewer can do to a member, in the menu's order; nothing to themselves. */
export function memberActions(
  c: Viewed,
  member: Pick<community.Member, "user" | "role" | "timeoutUntil">,
  viewerId: string | undefined,
  nowMs: number,
): MemberAction[] {
  if (!member.user || !viewerId || member.user.id === viewerId) return [];
  const viewerRole = c.viewer?.role ?? community.MemberRole.UNSPECIFIED;
  const actions: MemberAction[] = [];
  if (can(c, P.MANAGE_ROLES))
    for (const role of assignableRoles(viewerRole, member.role))
      actions.push({ kind: "role", role });
  if (can(c, P.TRANSFER_OWNERSHIP)) actions.push({ kind: "transfer" });
  if (can(c, P.MANAGE_MEMBERS) && viewerRole > member.role)
    actions.push(
      { kind: memberTimeoutMs(member, nowMs) > 0 ? "clearTimeout" : "timeout" },
      { kind: "remove" },
      { kind: "ban" },
    );
  return actions;
}

export type ThreadAction =
  | "edit"
  | "pin"
  | "unpin"
  | "lock"
  | "unlock"
  | "announce"
  | "unannounce"
  | "closePoll"
  | "history"
  | "reveal"
  | "delete";

/** What the viewer can do to a thread, in the menu's order; sharing and reporting go before `delete`. */
export function threadActions(c: Viewed, thread: community.Thread): ThreadAction[] {
  const viewer = thread.viewer;
  const actions: ThreadAction[] = [];
  if (viewer?.canEdit) actions.push("edit");
  if (viewer?.canModerate)
    actions.push(thread.pinned ? "unpin" : "pin", thread.locked ? "unlock" : "lock");
  // A thread waiting for review is not announced, nor its mark taken back, until it is restored.
  if (can(c, P.ANNOUNCE) && thread.state !== community.PostState.HIDDEN)
    actions.push(thread.announcement ? "unannounce" : "announce");
  if (thread.poll && !thread.poll.closed && ((viewer?.mine && isMember(c)) || viewer?.canModerate))
    actions.push("closePoll");
  actions.push(...readActions(c, thread));
  if (viewer?.canDelete) actions.push("delete");
  return actions;
}

export type ReplyAction = Extract<ThreadAction, "edit" | "history" | "reveal" | "delete">;

/** What the viewer can do to a reply, in the menu's order; reporting goes before `delete`. */
export function replyActions(c: Viewed, reply: community.Reply): ReplyAction[] {
  const actions: ReplyAction[] = [];
  if (reply.viewer?.canEdit) actions.push("edit");
  actions.push(...readActions(c, reply));
  if (reply.viewer?.canDelete) actions.push("delete");
  return actions;
}

/** What only the staff reads of a post: what it said before, and who wrote an anonymous one. */
function readActions(
  c: Viewed,
  post: Pick<community.Thread, "pseudonym">,
): ("history" | "reveal")[] {
  return [
    ...(can(c, P.MODERATE_CONTENT) ? (["history"] as const) : []),
    ...(post.pseudonym && can(c, P.REVEAL_AUTHOR) ? (["reveal"] as const) : []),
  ];
}

export const THREAD_TITLE_LENGTH = 100;
export const THREAD_BODY_LENGTH = 5000;
export const THREAD_TAGS_MAX = 5;
export const REPLY_BODY_LENGTH = 2000;

/** A thread as its edit form holds it. */
export interface ThreadEdit {
  title: string;
  body: string;
  /** As typed: `#a #b`. */
  tags: string;
}

export const threadEditOf = (
  thread: Pick<community.Thread, "title" | "body" | "tags">,
): ThreadEdit => ({
  title: thread.title,
  body: thread.body,
  tags: thread.tags.map((tag) => `#${tag}`).join(" "),
});

/** What a save of a thread sends: only what was changed; `undefined` when nothing was. */
export function threadChanges(before: ThreadEdit, after: ThreadEdit) {
  const title = after.title.trim();
  const body = after.body.trim();
  const tags = parseTags(after.tags, THREAD_TAGS_MAX);
  const changes = {
    title: title === before.title.trim() ? undefined : title,
    body: body === before.body.trim() ? undefined : body,
    tags:
      tags.join(" ") === parseTags(before.tags, THREAD_TAGS_MAX).join(" ")
        ? undefined
        : { values: tags },
  };
  return Object.values(changes).some((change) => change !== undefined) ? changes : undefined;
}
