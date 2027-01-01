import { afterEach, expect, it, vi } from "vitest";
import { connectWebTransport } from "./transport.js";

/** A session that is open until it is closed, and then says so. */
class Session {
  static made: Session[] = [];
  readonly ready = Promise.resolve();
  private over = Promise.withResolvers<void>();
  readonly closed = this.over.promise;
  readonly datagrams = { readable: new ReadableStream(), writable: new WritableStream() };
  readonly close = vi.fn(() => this.over.resolve());
  constructor() {
    Session.made.push(this);
  }
  createBidirectionalStream() {
    return Promise.resolve({ readable: new ReadableStream(), writable: new WritableStream() });
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  Session.made = [];
});

it("ends the connection of a page that is left, once", async () => {
  const page = new EventTarget();
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
  vi.stubGlobal("WebTransport", Session);
  const over = Promise.withResolvers<string>();
  const endpoints = {
    webtransportUrl: "https://rt.example.com/rt",
    webtransportCertHashes: [],
    websocketUrl: "",
  };
  await connectWebTransport(endpoints, { onFrame: () => {}, onClose: over.resolve }, 1000);
  const session = Session.made[0]!;
  expect(session.close).not.toHaveBeenCalled();

  page.dispatchEvent(new Event("pagehide"));
  expect(session.close).toHaveBeenCalled();
  // Whoever holds the connection hears it: a page that comes back connects again.
  expect(await over.promise).toBe("closed");
  const calls = session.close.mock.calls.length;
  page.dispatchEvent(new Event("pagehide"));
  expect(session.close).toHaveBeenCalledTimes(calls);
});
