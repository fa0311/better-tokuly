import { type Response, readRequest } from "@tokuly/miniapp/protocol";

/**
 * The host's end of the bridge in the app: which messages of the web view
 * count, what it may load, and the way back to the page.
 *
 * Every frame of the page can reach `window.ReactNativeWebView`, embeds of
 * other sites included. A message counts only when the platform says it came
 * from the main frame (`isTopFrame`, added to react-native-webview by
 * `patches/`) and from the approved origin (Android gives the sender's
 * origin, iOS its frame's URL). Where the platform cannot tell (an Android
 * web view without the message listener), nothing counts.
 */

/** What `onMessage` hands over (`WebViewMessage`). */
export interface BridgeMessage {
  url: string;
  data: string;
  isTopFrame?: boolean;
}

function originOf(url: string): string | undefined {
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

/**
 * The request in a message of the web view, if it is one of the mini app's:
 * `undefined` for anything else (ignore it), `{ error }` for a request that
 * breaks a rule (answer it with the error).
 */
export function readBridgeMessage(
  message: BridgeMessage,
  origin: string,
): ReturnType<typeof readRequest> {
  if (message.isTopFrame !== true || originOf(message.url) !== origin) return undefined;
  let data: unknown;
  try {
    data = JSON.parse(message.data);
  } catch {
    return undefined;
  }
  return readRequest(data);
}

/**
 * Whether the web view may go to `url`. The page itself stays on the
 * approved origin: no other site, no other app (`intent:`, deep links), no
 * files. Frames inside it load what the mini app embeds (iOS asks about them,
 * Android does not), as frames inside the web's frame do.
 */
export function mayLoad(request: { url: string; isTopFrame?: boolean }, origin: string): boolean {
  if (request.isTopFrame === false) return true;
  return originOf(request.url) === origin;
}

/**
 * The script that hands `response` to the page: a `message` event no window
 * sent, which is what the SDK listens for. It runs in the main frame, and
 * only while that shows the approved origin.
 */
export function replyScript(response: Response, origin: string): string {
  const payload = JSON.stringify(JSON.stringify(response));
  return `(function () {
  if (window.location.origin !== ${JSON.stringify(origin)}) return;
  window.dispatchEvent(new MessageEvent("message", { data: JSON.parse(${payload}) }));
})();
true;`;
}
