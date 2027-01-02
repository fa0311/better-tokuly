import {
  MutationObserver,
  type MutationObserverOptions,
  onlineManager,
  type QueryClient,
  QueryObserver,
  type QueryObserverOptions,
} from "@tanstack/react-query";
import { Code, ConnectError } from "@tokuly/api";
import { journal } from "@tokuly/core/query";
import { toast } from "sonner";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { useSessionStore } from "#/stores/session";
import { answersOf, createQueryClient, takeAnswers } from "./query";

describe("the app's query client", () => {
  const lost = new TypeError("Failed to fetch");
  const network = (on: boolean) => {
    vi.stubGlobal("navigator", { onLine: on });
    onlineManager.setOnline(on);
  };
  const watch = (client: QueryClient, options: QueryObserverOptions) => {
    const observer = new QueryObserver(client, options);
    onTestFinished(observer.subscribe(() => {}));
    return observer;
  };
  afterEach(() => {
    network(true);
    vi.unstubAllGlobals();
  });

  it.each([
    ["a read", undefined],
    ["a journaled read", journal],
  ])(
    "ends %s at once without a network, and makes it again when it is back",
    async (_, persister) => {
      const client = createQueryClient();
      client.mount();
      onTestFinished(() => client.unmount());
      network(false);
      const queryFn = vi.fn().mockRejectedValueOnce(lost).mockResolvedValue("read");
      const read = watch(client, { queryKey: ["read"], queryFn, persister });
      await vi.waitFor(() => expect(read.getCurrentResult().isLoadingError).toBe(true));
      expect(queryFn).toHaveBeenCalledTimes(1);
      network(true);
      await vi.waitFor(() => expect(read.getCurrentResult().data).toBe("read"));
    },
  );

  it("does not try a read again that was under way when the network went", async () => {
    const queryFn = vi.fn(async () => {
      network(false);
      throw lost;
    });
    const read = watch(createQueryClient(), { queryKey: ["read"], queryFn });
    await vi.waitFor(() => expect(read.getCurrentResult().isLoadingError).toBe(true));
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it("asks once for what is not answered in time, keeps what was read and says that it is from before", async () => {
    const said = vi.spyOn(toast, "message").mockReturnValue("");
    const late = vi.fn(async () => {
      throw new ConnectError("no answer in time", Code.DeadlineExceeded);
    });
    const client = createQueryClient();
    client.setQueryData(["kept"], "before", { updatedAt: 1 });
    const kept = watch(client, { queryKey: ["kept"], queryFn: late });
    await vi.waitFor(() => expect(kept.getCurrentResult().isRefetchError).toBe(true));
    expect(kept.getCurrentResult().data).toBe("before");
    expect(late).toHaveBeenCalledTimes(1);
    expect(said).toHaveBeenCalledTimes(1);
    // With nothing to show, the screen says it.
    const first = watch(client, { queryKey: ["first"], queryFn: late });
    await vi.waitFor(() => expect(first.getCurrentResult().isLoadingError).toBe(true));
    expect(said).toHaveBeenCalledTimes(1);
  });

  it("keeps what was read when it cannot be read again", async () => {
    const client = createQueryClient();
    client.setQueryData(["read"], "before", { updatedAt: 1 });
    network(false);
    const read = watch(client, { queryKey: ["read"], queryFn: () => Promise.reject(lost) });
    await vi.waitFor(() => expect(read.getCurrentResult().isError).toBe(true));
    expect(read.getCurrentResult()).toMatchObject({ data: "before", isLoadingError: false });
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
