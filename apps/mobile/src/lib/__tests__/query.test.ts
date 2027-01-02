import {
  focusManager,
  MutationObserver,
  type MutationObserverOptions,
  onlineManager,
  type QueryClient,
  QueryObserver,
} from "@tanstack/react-query";
import { Code, ConnectError } from "@tokuly/api";
import { federationQueries } from "@tokuly/core/federation";
import { journal } from "@tokuly/core/query";
import { addNetworkStateListener, getNetworkStateAsync } from "expo-network";
import { AppState, type AppStateStatus } from "react-native";
import { useSessionStore } from "#/features/session/store";
import { resetApi } from "#/lib/api";
import { said } from "#/testing/overlays";
import { createQueryClient } from "../query";

/** What the phone tells the app, as the app listens for it. */
function appStateListener(): (state: AppStateStatus) => void {
  const calls = jest.mocked(AppState.addEventListener).mock.calls;
  const call = calls.findLast(([event]) => event === "change");
  if (!call) throw new Error("nobody listens to the app state");
  return call[1] as (state: AppStateStatus) => void;
}
function networkListener(): (state: { isConnected?: boolean }) => void {
  const call = jest.mocked(addNetworkStateListener).mock.calls.at(-1);
  if (!call) throw new Error("nobody listens to the network");
  return call[0] as (state: { isConnected?: boolean }) => void;
}

jest.spyOn(AppState, "addEventListener");

describe("the query cache follows the phone", () => {
  it("reads what is on screen again when the app is back in front", async () => {
    // As the account's scope holds it.
    const queryClient = createQueryClient();
    queryClient.mount();
    let reads = 0;
    const observer = new QueryObserver(queryClient, {
      queryKey: ["on-screen"],
      queryFn: () => ++reads,
      staleTime: 0,
    });
    const off = observer.subscribe(() => {});
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(reads).toBe(1);

    appStateListener()("background");
    expect(focusManager.isFocused()).toBe(false);
    appStateListener()("active");
    expect(focusManager.isFocused()).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(reads).toBe(2);
    off();
    queryClient.unmount();
    queryClient.clear();
  });

  it("knows when the phone is offline, and when it is back", () => {
    const queryClient = createQueryClient();
    const off = new QueryObserver(queryClient, { queryKey: ["any"], queryFn: () => 1 }).subscribe(
      () => {},
    );
    networkListener()({ isConnected: false });
    expect(onlineManager.isOnline()).toBe(false);
    networkListener()({ isConnected: true });
    expect(onlineManager.isOnline()).toBe(true);
    // Not known yet: online.
    networkListener()({ isConnected: false });
    networkListener()({});
    expect(onlineManager.isOnline()).toBe(true);
    off();
    queryClient.clear();
  });

  it("asks for the network it starts with, and keeps a change that came before the answer", async () => {
    // The phone tells of changes only: one that starts without a network says nothing by itself.
    const answer = jest.mocked(getNetworkStateAsync);
    const start = async (change?: { isConnected: boolean }) => {
      onlineManager.setOnline(true);
      answer.mockResolvedValueOnce({ isConnected: false });
      const off = onlineManager.subscribe(() => {});
      if (change) networkListener()(change);
      await new Promise((resolve) => setTimeout(resolve, 0));
      const online = onlineManager.isOnline();
      off();
      return online;
    };
    expect(await start()).toBe(false);
    expect(await start({ isConnected: true })).toBe(true);
    onlineManager.setOnline(true);
  });

  it("fails a read at once without a network, and reads it again when it is back", async () => {
    const queryClient = createQueryClient();
    queryClient.mount();
    let network = false;
    let reads = 0;
    // One in the realtime journal, one plain: the same for both.
    const observers = [undefined, journal].map(
      (persister, index) =>
        new QueryObserver(queryClient, {
          queryKey: ["never-read", index],
          queryFn: async () => {
            reads += 1;
            if (!network) throw new TypeError("Network request failed");
            return "rows";
          },
          persister,
        }),
    );
    onlineManager.setOnline(false);
    const offs = observers.map((observer) => observer.subscribe(() => {}));
    await new Promise((resolve) => setTimeout(resolve, 0));
    // Not asked twice: nothing changes until the network does.
    expect(reads).toBe(2);
    for (const observer of observers)
      expect(observer.getCurrentResult()).toMatchObject({
        isLoadingError: true,
        fetchStatus: "idle",
      });

    network = true;
    onlineManager.setOnline(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    for (const observer of observers) expect(observer.getCurrentResult().data).toBe("rows");
    for (const off of offs) off();
    queryClient.unmount();
    queryClient.clear();
  });

  it("gives up a read that is never answered", async () => {
    jest.useFakeTimers();
    try {
      const queryClient = createQueryClient();
      let reads = 0;
      const observer = new QueryObserver(queryClient, {
        queryKey: ["dead-connection"],
        queryFn: () => {
          reads += 1;
          return new Promise(() => {});
        },
      });
      const off = observer.subscribe(() => {});
      await jest.advanceTimersByTimeAsync(29_000);
      expect(observer.getCurrentResult().isPending).toBe(true);
      await jest.advanceTimersByTimeAsync(2_000);
      expect(observer.getCurrentResult().isLoadingError).toBe(true);
      expect(reads).toBe(1);
      off();
      queryClient.clear();
    } finally {
      jest.useRealTimers();
    }
  });

  it("gives a read that makes a slow call the time that call has", async () => {
    jest.useFakeTimers();
    try {
      const queryClient = createQueryClient();
      const observer = new QueryObserver(queryClient, {
        ...federationQueries.account(
          () => ({ lookUpRemoteAccount: () => new Promise(() => {}) }) as never,
          "@yuki@example.test",
        ),
      });
      const off = observer.subscribe(() => {});
      await jest.advanceTimersByTimeAsync(59_000);
      expect(observer.getCurrentResult().isPending).toBe(true);
      await jest.advanceTimersByTimeAsync(1_000);
      expect(observer.getCurrentResult().isLoadingError).toBe(true);
      off();
      queryClient.clear();
    } finally {
      jest.useRealTimers();
    }
  });

  it("does not ask again for a call that had its time: its limit and the read's end in one moment", async () => {
    const queryClient = createQueryClient();
    const reads = jest.fn(async () => {
      throw new ConnectError("no answer in time", Code.DeadlineExceeded);
    });
    const observer = new QueryObserver(queryClient, { queryKey: ["had-its-time"], queryFn: reads });
    const off = observer.subscribe(() => {});
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(observer.getCurrentResult()).toMatchObject({
      isLoadingError: true,
      fetchStatus: "idle",
    });
    expect(reads).toHaveBeenCalledTimes(1);
    off();
    queryClient.clear();
  });

  it("says nothing of failed re-reads while the phone is offline: the screen does", async () => {
    const queryClient = createQueryClient();
    queryClient.mount();
    let fails = false;
    const observer = new QueryObserver(queryClient, {
      queryKey: ["kept-rows"],
      queryFn: async () => {
        if (fails) throw new TypeError("Network request failed");
        return "rows";
      },
    });
    const off = observer.subscribe(() => {});
    await observer.refetch();
    fails = true;
    onlineManager.setOnline(false);
    await observer.refetch();
    expect(observer.getCurrentResult()).toMatchObject({ data: "rows", isLoadingError: false });
    expect(said).not.toHaveBeenCalled();
    onlineManager.setOnline(true);
    off();
    queryClient.unmount();
    queryClient.clear();
  });

  it("says once, quietly, that a re-read over what is on screen failed; a first read is the screen's to say", async () => {
    const queryClient = createQueryClient();
    queryClient.mount();
    let reads = 0;
    const read = async () => {
      if (++reads > 1) throw new Error("offline");
      return "rows";
    };
    const first = new QueryObserver(queryClient, {
      queryKey: ["list", 1],
      queryFn: read,
      retry: false,
    });
    const offFirst = first.subscribe(() => {});
    await first.refetch();
    expect(said).not.toHaveBeenCalled();

    // Read again (a reconnect, a write nearby): it fails, the rows stay, one toast says so.
    await first.refetch();
    expect(first.getCurrentResult()).toMatchObject({ data: "rows", isLoadingError: false });
    expect(said).toHaveBeenCalledTimes(1);
    expect(said.mock.calls[0]?.[0]).toBe(
      "最新の内容を読み込めなかった… いまは前の内容を表示しているよ",
    );

    // What was there and is gone is said in its own place (`Gone`), not as a failure.
    const link = new QueryObserver(queryClient, {
      queryKey: ["link"],
      queryFn: async () => {
        throw new ConnectError("ended", Code.NotFound);
      },
      initialData: "room",
      retry: false,
    });
    const offLink = link.subscribe(() => {});
    await link.refetch();
    expect(link.getCurrentResult()).toMatchObject({ data: "room", isRefetchError: true });
    expect(said).toHaveBeenCalledTimes(1);
    offLink();

    // Nothing on screen yet: `LoadFailed` in the list's place, no toast on top of it.
    const empty = new QueryObserver(queryClient, {
      queryKey: ["list", 2],
      queryFn: read,
      retry: false,
    });
    const offEmpty = empty.subscribe(() => {});
    await empty.refetch();
    expect(empty.getCurrentResult().isLoadingError).toBe(true);
    expect(said).toHaveBeenCalledTimes(1);
    offFirst();
    offEmpty();
    queryClient.unmount();
    queryClient.clear();
  });
});

/** Another account becomes the one in use (or nobody), as the session store tells it. */
function use(userId: string | null): void {
  resetApi();
  useSessionStore.setState(({ generation }) => ({
    state: (userId
      ? { status: "signedIn", sessionId: `s-${userId}`, me: { user: { id: userId } } }
      : { status: "signedOut" }) as never,
    generation: generation + 1,
  }));
}

describe("what a write is by default", () => {
  const tap = (client: QueryClient, options: MutationObserverOptions<unknown, Error, void>) =>
    new MutationObserver(client, options).mutate().catch((error: unknown) => error);

  beforeEach(() => use("ana"));
  afterEach(() => {
    onlineManager.setOnline(true);
    useSessionStore.setState({ state: { status: "unknown" } });
  });

  it("fails at once without a network, and is not sent when it is back", async () => {
    const client = createQueryClient();
    client.mount();
    onlineManager.setOnline(false);
    const send = jest.fn(async () => {
      throw new TypeError("Network request failed");
    });
    const onError = jest.fn();
    expect(await tap(client, { mutationFn: send, onError })).toBeInstanceOf(TypeError);
    expect(onError).toHaveBeenCalledTimes(1);
    onlineManager.setOnline(true);
    await client.resumePausedMutations();
    expect(send).toHaveBeenCalledTimes(1);
    client.unmount();
    client.clear();
  });

  it("belongs to the account that tapped: waiting its turn, it is not sent as the next one", async () => {
    const client = createQueryClient();
    let answer = () => {};
    const first = tap(client, {
      scope: { id: "rules" },
      mutationFn: () =>
        new Promise<void>((resolve) => {
          answer = resolve;
        }),
    });
    const send = jest.fn(async () => {});
    const second = tap(client, { scope: { id: "rules" }, mutationFn: send });
    await new Promise((resolve) => setTimeout(resolve, 0));
    use("ben");
    answer();
    await Promise.all([first, second]);
    expect(send).not.toHaveBeenCalled();
    client.clear();
  });

  it("is nobody's when it is asked of a screen of an account that left", async () => {
    const client = createQueryClient();
    use("ben");
    const send = jest.fn(async () => {});
    // A question answered after the switch.
    await tap(client, { mutationFn: send });
    expect(send).not.toHaveBeenCalled();
    client.clear();
  });

  it("can be made while nobody is signed in: going on with an account of this phone", async () => {
    use(null);
    const client = createQueryClient();
    const onSuccess = jest.fn();
    const goOn = async () => use("ana");
    await tap(client, { mutationFn: goOn, onSuccess });
    expect(onSuccess).toHaveBeenCalledTimes(1);
    client.clear();
  });
});
