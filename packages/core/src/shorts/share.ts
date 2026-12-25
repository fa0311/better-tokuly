import { shorts } from "@tokuly/api";
import type { ShareSurface } from "../engagement/share";

const { ShareTarget } = shorts;

/** How shorts, which count their own shares for ranking, count each surface (`ShareShort`). */
export const SHORT_SHARE_TARGET: Record<ShareSurface, shorts.ShareTarget> = {
  chat: ShareTarget.CHAT,
  note: ShareTarget.NOTE,
  story: ShareTarget.STORY,
  thread: ShareTarget.OTHER,
  copy: ShareTarget.COPY_LINK,
  // Its link, inside the code.
  embed: ShareTarget.COPY_LINK,
  system: ShareTarget.SYSTEM,
};
