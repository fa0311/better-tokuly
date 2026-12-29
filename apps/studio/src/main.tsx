import { QueryClientProvider } from "@tanstack/react-query";
import {
  pageOwner,
  rereadWhenBack,
  retryDelay,
  shouldRetry,
  WriteClient,
} from "@tokuly/core/query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import { App } from "./app";
import { api } from "./lib/api";
import { SERVER_URL } from "./lib/config";
import { followSystemTheme, themeCss } from "./lib/theme";
import "./styles.css";

const style = document.createElement("style");
style.textContent = themeCss();
document.head.append(style);
followSystemTheme(document.documentElement);

/** Whose the window is. A session the server ended can be followed by another account's without a reload. */
function accountNow(): string | null | undefined {
  const { state } = api.session;
  if (state.status === "signedIn") return state.me.user?.id;
  return state.status === "signedOut" ? null : undefined;
}
const queryClient = new WriteClient(() => pageOwner(accountNow), {
  defaultOptions: { queries: { retry: shouldRetry, retryDelay, refetchOnWindowFocus: false } },
});

rereadWhenBack(queryClient, api.reach);

// Another account (or a sign-out elsewhere) makes everything held here stale: start over.
api.session.onAccountChange(() => window.location.reload());
// No server chosen yet: the app asks for one first (`App`).
if (SERVER_URL) void api.session.restore();

const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
        <Toaster position="bottom-center" theme="system" richColors />
      </QueryClientProvider>
    </StrictMode>,
  );
