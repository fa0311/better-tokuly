import { inDesktopApp } from "./desktop";
import { followSystemTheme } from "./theme";

/**
 * A second window of the Studio. It has no page of its own: the main window opens it empty and
 * draws into it (`components/second-window.tsx`), so there is one session, one connection and one
 * copy of everything read, and the keychain has a single reader. In the desktop app the shell
 * makes the window and keeps it on top (`src-tauri/src/windows.rs`); it carries this name.
 */
const NAME = "chat";

/** What the shell says when the person closed the window. */
const CLOSED = "second-window-closed";

const open = new Set<Window>();

/** Opens it, dressed like the main window; `null` when the system refused. Call it from a click. */
export function openSecondWindow(size: { width: number; height: number }): Window | null {
  const second = window.open(
    "about:blank",
    NAME,
    `popup,width=${size.width},height=${size.height}`,
  );
  if (!second) return null;
  const { document: page } = second;
  page.documentElement.lang = document.documentElement.lang;
  for (const sheet of document.querySelectorAll<HTMLElement>('style, link[rel="stylesheet"]')) {
    const copy = page.importNode(sheet, true);
    // An empty page has no address that a relative one could start from.
    if (sheet instanceof HTMLLinkElement) copy.setAttribute("href", sheet.href);
    page.head.append(copy);
  }
  followSystemTheme(page.documentElement);
  open.add(second);
  // Nothing draws into it once this page is gone. The shell sees to it by itself.
  window.addEventListener("pagehide", () => second.close());
  return second;
}

export async function closeSecondWindow(second: Window): Promise<void> {
  if (!inDesktopApp) return second.close();
  const { WebviewWindow } = await import("@tauri-apps/api/webviewWindow");
  await (await WebviewWindow.getByLabel(NAME))?.close();
}

/** Calls `onClosed` once the window is gone, whoever closed it. Returns the unsubscribe. */
export function onSecondWindowClosed(second: Window, onClosed: () => void): () => void {
  const gone = () => {
    open.delete(second);
    onClosed();
  };
  if (inDesktopApp) {
    const listening = import("@tauri-apps/api/event").then(({ once }) => once(CLOSED, gone));
    return () => void listening.then((stop) => stop());
  }
  const timer = setInterval(() => second.closed && gone(), 300);
  return () => clearInterval(timer);
}

/** Whether the person is looking at the Studio, in either of its windows. */
export function studioHasFocus(): boolean {
  return (
    document.hasFocus() || [...open].some((second) => !second.closed && second.document.hasFocus())
  );
}
