import { beforeEach, expect, it, vi } from "vitest";
import { sendClientError } from "./client-errors-send";

const { reportClientError } = vi.hoisted(() => ({
  reportClientError: vi.fn(async (_: { message: string }) => ({})),
}));
vi.mock("#/lib/api", () => ({ api: () => ({ service: () => ({ reportClientError }) }) }));

beforeEach(() => {
  vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
  vi.stubGlobal("document", { querySelector: () => null });
});

it("leaves out Chromium's notice of an observed size, by its exact words, and nothing else", () => {
  const notice = "ResizeObserver loop completed with undelivered notifications.";
  sendClientError(notice, "uncaught", "/chat");
  expect(reportClientError).not.toHaveBeenCalled();

  sendClientError("ResizeObserver is not defined", "uncaught", "/chat");
  sendClientError(new Error(notice), "uncaught", "/chat");
  expect(reportClientError.mock.calls.map(([report]) => report.message)).toEqual([
    "ResizeObserver is not defined",
    notice,
  ]);
});
