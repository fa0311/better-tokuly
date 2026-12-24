import type { NavClaim } from "#/seams/nav";

/** Mini apps are opened from the chats: a card, the ＋, and the button of the chat list. */
export default { primary: "chat", paths: ["/miniapps"] } satisfies NavClaim;
