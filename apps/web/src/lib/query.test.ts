import {
  MutationObserver,
  type MutationObserverOptions,
  onlineManager,
} from "@tanstack/react-query";
import { journal } from "@tokuly/core/query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useSessionStore } from "#/stores/session";
import { answersOf, createQueryClient, takeAnswers } from "./query";

describe("the app's query client", () => {
  it("lets a journaled query wait for the network like any other", () => {
    const options = createQueryClient().defaultQueryOptions({
      queryKey: ["journaled"],
      queryFn: () => 1,
      persister: journal,
    });
    expect(options.networkMode).toBe("online");
  });
});

describe("what the server asked for a page", () => {
  it("arrives with its age, and without what got no answer", async () => {
    const server = createQueryClient();
    server.setQueryData(["asked"], { open: true }, { updatedAt: 1000 });
    server.setQueryData(["none"], null);
    await server
      .fetchQuery({
        queryKey: ["failed"],
        queryFn: () => Promise.reject(new Error("no")),
        retry: false,
      })
      .catch(() => {});

    const page = createQueryClient();
    takeAnswers(page, answersOf(server));
    expect(page.getQueryData(["asked"])).toEqual({ open: true });
    expect(page.getQueryState(["asked"])?.dataUpdatedAt).toBe(1000);
    expect(page.getQueryState(["none"])?.status).toBe("success");
    expect(page.getQueryState(["failed"])).toBeUndefined();
  });
});

describe("what a write is by default", () => {
  const use = (userId: string | null) =>
    useSessionStore.setState({
      state: (userId
        ? { status: "signedIn", sessionId: `s-${userId}`, me: { user: { id: userId } } }
        : { status: "signedOut" }) as never,
    });
  const press = (options: MutationObserverOptions<unknown, Error, void>) =>
    new MutationObserver(createQueryClient(), options).mutate().catch((error: unknown) => error);

  afterEach(() => {
    onlineManager.setOnline(true);
    useSessionStore.setState({ state: { status: "unknown" } });
  });

  it("fails at once without a network", async () => {
    use("ana");
    onlineManager.setOnline(false);
    const lost = new TypeError("Failed to fetch");
    const onError = vi.fn();
    expect(await press({ mutationFn: () => Promise.reject(lost), onError })).toBe(lost);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("does not go on as the account signed in to after it was pressed", async () => {
    use("ana");
    const send = vi.fn(async () => "sent");
    const pressed = press({ mutationFn: send });
    use(null);
    use("ben");
    expect(await pressed).toBeUndefined();
    expect(send).not.toHaveBeenCalled();
  });

  it("tells signing in and signing out how they went", async () => {
    const onSuccess = vi.fn();
    use(null);
    await press({ mutationFn: async () => use("ana"), onSuccess });
    await press({ mutationFn: async () => use(null), onSuccess });
    expect(onSuccess).toHaveBeenCalledTimes(2);
  });
});
