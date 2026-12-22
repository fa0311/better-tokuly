import { QueryClientProvider } from "@tanstack/react-query";
import { retryDelay, shouldRetry, WriteClient } from "@tokuly/core/query";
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

// Another account loads the page anew (below), so whatever this client sends is its own account's.
const own = { maySend: () => true, mayHear: () => true };
const queryClient = new WriteClient(() => own, {
  defaultOptions: { queries: { retry: shouldRetry, retryDelay, refetchOnWindowFocus: false } },
});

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
        <Toaster position="bottom-center" richColors />
      </QueryClientProvider>
    </StrictMode>,
  );
