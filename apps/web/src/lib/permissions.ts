/**
 * The browser's permissions: the only module that reads them, asks the browser for them, or calls
 * the APIs whose first use asks (position, camera and microphone, notifications, motion). A
 * feature asks through `askPermission` (`#/components/permission`), which explains first and shows
 * the refused state; the lint rule `lint/no-permission-request.grit` keeps the raw calls here
 * (docs/develop/ui.md, "Permissions and the first run"). The app has the same names in
 * `src/platform/permissions.ts`.
 */

/** What can be asked for on the web. (The app also has contacts, photos, background location and Bluetooth.) */
export type PermissionKind = "location" | "camera" | "microphone" | "notifications" | "motion";

/**
 * `granted`: works without asking. `ask`: the browser would prompt (or cannot tell without
 * prompting). `denied`: refused, only the browser's settings change it. `unsupported`: this browser
 * or device has no such thing.
 */
export type PermissionState = "granted" | "ask" | "denied" | "unsupported";

type MotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

function supported(kind: PermissionKind): boolean {
  if (typeof navigator === "undefined") return false;
  switch (kind) {
    case "location":
      return "geolocation" in navigator;
    case "camera":
    case "microphone":
      return Boolean(navigator.mediaDevices?.getUserMedia);
    case "notifications":
      return typeof Notification !== "undefined";
    case "motion":
      return typeof DeviceMotionEvent !== "undefined";
  }
}

const QUERY_NAME: Partial<Record<PermissionKind, string>> = {
  location: "geolocation",
  camera: "camera",
  microphone: "microphone",
};

/** What the browser had answered before in this tab, for browsers that cannot be asked quietly. */
const answered = new Map<PermissionKind, PermissionState>();

function fromBrowser(state: globalThis.PermissionState): PermissionState {
  return state === "granted" ? "granted" : state === "denied" ? "denied" : "ask";
}

/** The permission's state, without prompting. */
export async function permissionState(kind: PermissionKind): Promise<PermissionState> {
  if (!supported(kind)) return "unsupported";
  if (kind === "notifications") return fromBrowser(notificationPermission());
  if (kind === "motion") {
    // iOS asks once per page through `requestPermission`; elsewhere motion needs no permission.
    const motion = DeviceMotionEvent as MotionEventWithPermission;
    return typeof motion.requestPermission === "function"
      ? (answered.get(kind) ?? "ask")
      : "granted";
  }
  const name = QUERY_NAME[kind];
  try {
    if (!name || !navigator.permissions?.query) throw new Error("no query");
    const status = await navigator.permissions.query({ name: name as PermissionName });
    return fromBrowser(status.state);
  } catch {
    return answered.get(kind) ?? "ask";
  }
}

function notificationPermission(): globalThis.PermissionState {
  const value = Notification.permission;
  return value === "default" ? "prompt" : value;
}

/**
 * Follows the permission while it is shown (a change in the browser's settings, another tab),
 * where the browser can tell; returns the function that stops.
 */
export function watchPermissionState(
  kind: PermissionKind,
  onChange: (state: PermissionState) => void,
): () => void {
  let stopped = false;
  let status: PermissionStatus | null = null;
  const update = () => {
    if (!stopped) void permissionState(kind).then((state) => !stopped && onChange(state));
  };
  update();
  const name = kind === "notifications" ? "notifications" : QUERY_NAME[kind];
  if (name && typeof navigator !== "undefined" && navigator.permissions?.query) {
    navigator.permissions.query({ name: name as PermissionName }).then(
      (result) => {
        if (stopped) return;
        status = result;
        result.addEventListener("change", update);
      },
      () => undefined,
    );
  }
  // Coming back from the browser's settings.
  document.addEventListener("visibilitychange", update);
  return () => {
    stopped = true;
    status?.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
  };
}

/**
 * Opens the browser's own prompt. Only `askPermission` calls this, from a tap on our explanation.
 */
export async function requestPermission(kind: PermissionKind): Promise<PermissionState> {
  if (!supported(kind)) return "unsupported";
  let state: PermissionState;
  switch (kind) {
    case "location":
      state = await new Promise<PermissionState>((resolve) =>
        navigator.geolocation.getCurrentPosition(
          () => resolve("granted"),
          (error) => resolve(error.code === error.PERMISSION_DENIED ? "denied" : "granted"),
          { maximumAge: Number.POSITIVE_INFINITY, timeout: 30_000 },
        ),
      );
      break;
    case "camera":
    case "microphone":
      try {
        const stream = await navigator.mediaDevices.getUserMedia(
          kind === "camera" ? { video: true, audio: false } : { audio: true, video: false },
        );
        for (const track of stream.getTracks()) track.stop();
        state = "granted";
      } catch (error) {
        const name = error instanceof DOMException ? error.name : "";
        state =
          name === "NotFoundError" || name === "OverconstrainedError" ? "unsupported" : "denied";
      }
      break;
    case "notifications":
      state = fromBrowser(
        notificationPermission() === "prompt"
          ? await Notification.requestPermission().then((value) =>
              value === "default" ? "prompt" : value,
            )
          : notificationPermission(),
      );
      break;
    case "motion": {
      const motion = DeviceMotionEvent as MotionEventWithPermission;
      state =
        typeof motion.requestPermission === "function"
          ? (await motion.requestPermission().catch(() => "denied" as const)) === "granted"
            ? "granted"
            : "denied"
          : "granted";
      break;
    }
  }
  answered.set(kind, state);
  return state;
}

/** One reading of the device's position. Ask first (`askPermission("location")`). */
export function currentPosition(options: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!supported("location")) return reject(new Error("no geolocation"));
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

/** Readings as the device moves; returns the function that stops. Ask first. */
export function watchPosition(
  onFix: (position: GeolocationPosition) => void,
  onError: (error: GeolocationPositionError) => void,
  options: PositionOptions,
): () => void {
  if (!supported("location")) return () => undefined;
  const id = navigator.geolocation.watchPosition(onFix, onError, options);
  return () => navigator.geolocation.clearWatch(id);
}

/** The camera and/or the microphone as a stream. Ask first. */
export function userMedia(constraints: MediaStreamConstraints): Promise<MediaStream> {
  if (!supported("camera")) return Promise.reject(new DOMException("no media", "NotFoundError"));
  return navigator.mediaDevices.getUserMedia(constraints);
}

/** Whether this device can give its position, its camera or microphone, notifications, motion. */
export function permissionSupported(kind: PermissionKind): boolean {
  return supported(kind);
}

/** Which browser's steps to show for allowing a permission again. */
export type BrowserFamily =
  | "installed"
  | "chrome"
  | "edge"
  | "samsung"
  | "firefox"
  | "safariIos"
  | "otherIos"
  | "safariMac"
  | "other";

export function browserFamily(
  userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent,
  standalone = typeof window !== "undefined" &&
    window.matchMedia?.("(display-mode: standalone)").matches,
): BrowserFamily {
  const ios = /iPhone|iPad|iPod/.test(userAgent);
  if (standalone && !ios) return "installed";
  if (ios) return /CriOS|FxiOS|EdgiOS/.test(userAgent) ? "otherIos" : "safariIos";
  if (/SamsungBrowser/.test(userAgent)) return "samsung";
  if (/Edg\//.test(userAgent)) return "edge";
  if (/Firefox\//.test(userAgent)) return "firefox";
  if (/Chrome\//.test(userAgent)) return "chrome";
  if (/Safari\//.test(userAgent) && /Macintosh/.test(userAgent)) return "safariMac";
  return "other";
}
