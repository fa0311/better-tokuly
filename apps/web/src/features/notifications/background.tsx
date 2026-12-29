import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { type AnyRouter, useRouter, useRouterState } from "@tanstack/react-router";
import type { notify } from "@tokuly/api";
import { personId } from "@tokuly/core/chat";
import { entryReceived, withRead, withReceived, withRemoved } from "@tokuly/core/notifications";
import { isSaidHere } from "@tokuly/core/notifications/said-here";
import { reread } from "@tokuly/core/query";
import { X } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { create } from "zustand";
import { onDemand } from "#/components/on-demand";
import { announcementId, dismissAnnounced, noteAnnounced } from "#/lib/announced";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { loadNow } from "#/lib/load-module";
import { calmPage, takeNudgeMoment, useFloatingNudge, useNudgeResting } from "#/lib/nudge";
import { realtime } from "#/lib/realtime";
import { useTranslation } from "#/lib/use-translation";
import { setBadge } from "#/stores/badges";
import { useSessionStore } from "#/stores/session";
import { applyInboxChange, applyUnread, notifyKeys, rereadInbox, useUnread } from "./api";
import { EntryText } from "./entry-text";
import { NotificationFace } from "./notification-face";
import {
  closeEndedNotifications,
  closeShownNotifications,
  pushSupported,
  refreshPushRegistration,
  serviceWorker,
} from "./push";
import type { PushMoment } from "./push-nudge";

const PushNudge = onDemand(() => import("./push-nudge").then((module) => module.PushNudge));

const INBOX_PATH = "/notifications";

/**
 * Runs for as long as someone is signed in: keeps the unread badge and the
 * inbox lists current from the realtime connection, announces new
 * notifications with a toast, and looks after the service worker (system
 * notification clicks, the push registration).
 */
export default function NotificationsBackground() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const unread = useUnread();
  const userId = useSessionStore((s) =>
    s.state.status === "signedIn" ? (s.state.me.user?.id ?? "") : "",
  );
  const sessionId = useSessionStore((s) =>
    s.state.status === "signedIn" ? s.state.sessionId : "",
  );

  // The badge on the navigation follows the unread count (the installed app's icon takes it from there).
  useEffect(() => {
    setBadge("notifications", unread.total);
  }, [unread.total]);

  useEffect(() => {
    const client = realtime();

    const announce = (entry: notify.Notification) => {
      noteAnnounced(entry);
      // A tap that opened nothing leaves the toast, to be tapped again.
      const open = () =>
        void openNotification(queryClient, router, entry).then(
          (opened) => opened && toast.dismiss(toastId),
        );
      // One toast per entry: a grouped entry that grows updates its toast instead of stacking.
      const toastId = toast.custom(
        () => (
          <NotificationToast entry={entry} onOpen={open} onClose={() => toast.dismiss(toastId)} />
        ),
        {
          id: announcementId(entry.id),
          duration: entry.urgent ? 20_000 : 6_000,
        },
      );
    };

    const offFrame = client.onFrame((frame) => {
      if (frame.body.case === "chat") {
        const event = frame.body.value.event;
        const sender =
          event?.case === "messageCreated" ? personId(event.value.message?.sender) : "";
        const me = useSessionStore.getState().state;
        if (sender && me.status === "signedIn" && sender !== me.me.user?.id)
          pushMomentArrived("message");
        return;
      }
      if (frame.body.case === "welcome") {
        // Whatever was sent while the connection was down (or not up yet) is caught up here.
        void reread(queryClient, [notifyKeys.unread]);
        rereadInbox(queryClient);
        return;
      }
      if (frame.body.case !== "notify") return;
      const event = frame.body.value.event;
      switch (event.case) {
        case "received": {
          const entry = entryReceived(event.value, i18n.language);
          if (!entry) break;
          applyInboxChange(queryClient, (pages, filter) => withReceived(pages, entry, filter));
          if (entry.kind === "friend.added") pushMomentArrived("friend");
          if (shouldAnnounce(event.value, router.state.location.pathname)) announce(entry);
          break;
        }
        case "read": {
          if (event.value.bulk) rereadInbox(queryClient);
          else {
            const ids = new Set(event.value.notificationIds);
            applyInboxChange(queryClient, (pages, filter) => withRead(pages, ids, filter));
            dismissAnnounced(event.value.notificationIds);
          }
          void closeShownNotifications(event.value.bulk ? undefined : event.value.notificationIds);
          break;
        }
        case "removed": {
          if (event.value.bulk) rereadInbox(queryClient);
          else {
            const ids = new Set(event.value.notificationIds);
            applyInboxChange(queryClient, (pages) => withRemoved(pages, ids));
            dismissAnnounced(event.value.notificationIds);
          }
          void closeShownNotifications(event.value.bulk ? undefined : event.value.notificationIds);
          break;
        }
        default:
          return;
      }
      applyUnread(queryClient, event.value.unread);
    });
    client.start();

    return () => {
      offFrame();
      // Signed out: nothing of this account's inbox may greet the next person.
      // (Checked, because development double-mounts effects while still signed in.)
      if (useSessionStore.getState().state.status === "signedIn") return;
      queryClient.removeQueries({ queryKey: notifyKeys.all });
      setBadge("notifications", 0);
    };
  }, [queryClient, router]);

  // A tap on a system notification, relayed by the service worker.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void serviceWorker();
    const onMessage = (event: MessageEvent) => {
      const message = event.data as {
        type?: string;
        id?: string;
        path?: string;
      } | null;
      if (message?.type === "tokuly:notification-click") {
        event.ports[0]?.postMessage("ok");
        void openNotification(queryClient, router, {
          id: message.id ?? "",
          path: message.path || INBOX_PATH,
        });
      } else if (message?.type === "tokuly:push-subscription-change" && userId) {
        void refreshPushRegistration({ userId, sessionId });
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [queryClient, router, userId, sessionId]);

  // What is gone is not to be read on the lock screen either: looked for as a page opens, and while one is open.
  useEffect(() => {
    void closeEndedNotifications();
    const timer = setInterval(() => void closeEndedNotifications(), CLOSE_ENDED_EVERY_MS);
    return () => clearInterval(timer);
  }, []);

  // A push registration belongs to a session, and says which language to write in: this browser's is
  // renewed when a new one starts, and when the language is changed.
  useEffect(() => {
    if (!userId) return;
    const refresh = () => void refreshPushRegistration({ userId, sessionId });
    refresh();
    i18n.on("languageChanged", refresh);
    return () => i18n.off("languageChanged", refresh);
  }, [userId, sessionId]);

  return <PushNudgeSlot />;
}

/** How long after its end a notification may still stand while a page is open. */
const CLOSE_ENDED_EVERY_MS = 15_000;

/** A moment that makes asking for push fit, waiting for a calm page. */
const usePushMoment = create<{ moment: PushMoment | null }>(() => ({ moment: null }));

function pushMomentArrived(moment: PushMoment): void {
  if (!pushSupported() || Notification.permission !== "default") return;
  if (usePushMoment.getState().moment) return;
  if (takeNudgeMoment("push", moment)) usePushMoment.setState({ moment });
}

/** The app gets this long to settle after it starts before the ask may slide in. */
const SETTLE_MS = 2500;

/**
 * Where the floating ask to turn push on appears (`PushNudge`, loaded the first time): on a calm
 * page, after the app settled, when a moment brought it or its rest after the last "later" is
 * over, and only once per visit unless a moment brings it back. Its code and its queries load
 * only then; it hides itself while push is on or cannot be turned on with one tap.
 */
function PushNudgeSlot() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const moment = usePushMoment((state) => state.moment);
  const resting = useNudgeResting("push");
  const floating = useFloatingNudge();
  const [settled, setSettled] = useState(false);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const asking = moment ?? (!resting && !answered ? "welcome" : null);
  if (
    !asking ||
    !settled ||
    !calmPage(pathname) ||
    // The inbox has its own card.
    pathname.replace(/\/+$/, "") === INBOX_PATH ||
    (floating && floating !== "push") ||
    !pushSupported() ||
    Notification.permission !== "default"
  )
    return null;
  return (
    <Suspense fallback={null}>
      <PushNudge
        moment={asking}
        onGone={() => {
          usePushMoment.setState({ moment: null });
          setAnswered(true);
        }}
      />
    </Suspense>
  );
}

/**
 * Opens what a notification is about; what knows every kind of target loads
 * with the first. When that does not arrive, a toast says so: the tap opened
 * nothing (resolves to `false`).
 */
function openNotification(
  queryClient: QueryClient,
  router: AnyRouter,
  entry: { id: string; path: string },
): Promise<boolean> {
  return loadNow(() => import("./inbox-actions")).then(
    (actions) => {
      actions.openNotification(queryClient, router, entry);
      return true;
    },
    (error: unknown) => {
      toast.error(errorMessage(error));
      return false;
    },
  );
}

/**
 * Kinds an area celebrates by itself the moment they happen (`features/quest/frames.ts`: the
 * badge's card, or its own toast). A second toast from here said the same thing
 * at the same time and covered the page; the inbox still keeps the entry.
 */
const CELEBRATED_BY_ITS_AREA = new Set(["quest.badge"]);

/**
 * Whether a new notification deserves a toast: not when its producer asked
 * for no push (`silent`), not while the inbox itself is on screen (the entry
 * appears there), not for something already read on another device, not
 * while nobody is looking (push covers that), and not when its area or the open page says it itself.
 */
export function shouldAnnounce(
  received: notify.NotificationReceived,
  pathname: string,
  visible: boolean = document.visibilityState === "visible",
): boolean {
  const entry = received.notification;
  if (received.silent || !entry || entry.read || !visible) return false;
  if (CELEBRATED_BY_ITS_AREA.has(entry.kind)) return false;
  if (isSaidHere(entry.kind)) return false;
  return pathname.replace(/\/+$/, "") !== INBOX_PATH;
}

function NotificationToast({
  entry,
  onOpen,
  onClose,
}: {
  entry: notify.Notification;
  onOpen(): void;
  onClose(): void;
}) {
  const { t } = useTranslation("notifications");
  return (
    <div className="flex w-full items-start gap-1 p-2">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-xl p-1.5 text-left"
      >
        <NotificationFace entry={entry} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-black">
            <EntryText entry={entry} text={entry.title} />
          </span>
          {entry.body && (
            <span className="line-clamp-2 text-sm font-normal text-ink-soft">
              <EntryText entry={entry} text={entry.body} />
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        aria-label={t("toast.dismiss")}
        onClick={onClose}
        className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
