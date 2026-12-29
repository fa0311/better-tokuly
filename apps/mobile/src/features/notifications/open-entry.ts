import type { QueryClient } from "@tanstack/react-query";
import type { notify } from "@tokuly/api";
import * as WebBrowser from "expo-web-browser";
import { openHref } from "#/features/navigation/tabs-under";
import { markRead } from "./data";
import { targetOf } from "./target";

/** Tapping an entry: it becomes read, and its screen opens (or the web, for what the app has not yet). */
export function openEntry(queryClient: QueryClient, entry: notify.Notification): void {
  if (!entry.read) void markRead(queryClient, { ids: [entry.id] }).catch(() => {});
  const target = targetOf(entry.path);
  if (target?.type === "screen") openHref(target.href);
  else if (target?.type === "web") void WebBrowser.openBrowserAsync(target.url);
}
