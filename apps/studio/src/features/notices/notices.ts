import { live } from "@tokuly/api";
import { authorName } from "@tokuly/core/live";
import { entryReceived } from "@tokuly/core/notifications";
import { formatCount } from "@tokuly/core/video";
import type { ServerFrame } from "@tokuly/realtime";
import { storedMark } from "#/lib/desktop";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import { studioHasFocus } from "#/lib/second-window";

/**
 * The system's notifications of the Studio: what happens to the streamer while its window is
 * behind others. They go through the web's own `Notification`, which the shell's notification
 * plugin provides inside the desktop app.
 */

/** What of the inbox is told; the rest of it is not a streamer's business. */
const KINDS = new Set(["video.subscribed", "social.new_follower", "social.follow_request"]);

/** How long the same matter rests after it was told, so that a rain of gifts is not one of notices. */
const REST_MS = 10_000;

/** On unless the person turned them off on this machine. */
const turnedOff = storedMark("noticesOff");

export interface Notice {
  /** The matter: a newer notice of the same one stands for it. */
  about: string;
  title: string;
  body: string;
}

export type NoticePermission = NotificationPermission | "unsupported";

export function noticePermission(): NoticePermission {
  return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
}

/** Whether notices are shown: wanted, and allowed by the system. */
export function noticesOn(): boolean {
  return !turnedOff.read() && noticePermission() === "granted";
}

/** Turns notices on or off; on asks the system first. Returns whether they are on now. */
export async function setNotices(on: boolean): Promise<boolean> {
  if (on && noticePermission() === "default") await Notification.requestPermission();
  turnedOff.write(!on);
  return noticesOn();
}

/** What a pushed frame has to tell the streamer, if anything. */
export function noticeOf(frame: Pick<ServerFrame, "body">): Notice | undefined {
  if (frame.body.case === "notify") {
    const event = frame.body.value.event;
    if (event.case !== "received" || event.value.silent) return undefined;
    const entry = entryReceived(event.value, i18n.language);
    if (!entry || entry.read || !KINDS.has(entry.kind)) return undefined;
    return { about: entry.id, title: entry.title, body: entry.body };
  }
  // Raids and gifts are read from the stream's chat (`Rooms` follows those on air): a raid is told
  // there alone, and the inbox gets no gift while the Studio shows the stream.
  if (frame.body.case !== "live") return undefined;
  const event = frame.body.value.event;
  if (event.case !== "chatMessage") return undefined;
  const { id, kind, streamId, gift, notice } = event.value;
  if (kind === live.ChatMessageKind.GIFT && gift)
    return {
      about: `gift:${streamId}`,
      title: i18n.t("studio:notices.gift"),
      body: i18n.t("live:overlay.alert.gift", {
        count: Number(gift.coins),
        name: authorName(event.value),
        coins: formatCount(i18n.language, gift.coins),
      }),
    };
  if (kind !== live.ChatMessageKind.NOTICE) return undefined;
  if (notice?.kind !== live.ChatNoticeKind.RAID) return undefined;
  return {
    about: id,
    title: i18n.t("studio:notices.raid"),
    body: i18n.t("live:chat.raidNotice", {
      count: Number(notice.viewerCount),
      name: notice.channel?.name ?? "",
      formatted: formatCount(i18n.language, notice.viewerCount),
    }),
  };
}

/** Shows a matter at once and then lets it rest; what came meanwhile is shown as its latest state. */
export class Restful {
  private readonly resting = new Map<string, Notice | null>();

  constructor(private readonly show: (notice: Notice) => void) {}

  tell(notice: Notice): void {
    if (this.resting.has(notice.about)) {
      this.resting.set(notice.about, notice);
      return;
    }
    this.show(notice);
    this.resting.set(notice.about, null);
    setTimeout(() => {
      const latest = this.resting.get(notice.about);
      this.resting.delete(notice.about);
      if (latest) this.tell(latest);
    }, REST_MS);
  }
}

/** Tells what happens while the Studio does not have the focus. Returns the unsubscribe. */
export function followNotices(): () => void {
  const restful = new Restful(({ title, body }) => {
    if (noticesOn() && !studioHasFocus()) new Notification(title, { body });
  });
  return realtime.onFrame((frame) => {
    const notice = noticeOf(frame);
    if (notice) restful.tell(notice);
  });
}
