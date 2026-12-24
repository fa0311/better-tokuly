import { defineConfig } from "vite";

// Tokuly frames a mini app with an opaque origin, so its own scripts are CORS
// requests: every server that serves it allows any origin (and no credentials).
const cors = { origin: "*" };

export default defineConfig({
  server: { host: "127.0.0.1", port: 5182, cors },
  preview: { host: "127.0.0.1", port: 5182, cors },
});
