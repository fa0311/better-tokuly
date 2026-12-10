import { focusManager, onlineManager, QueryObserver } from "@tanstack/react-query";
import { journal } from "@tokuly/core/query";
import { addNetworkStateListener } from "expo-network";
import { AppState, type AppStateStatus } from "react-native";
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

  it("lets a journaled query wait for the network like any other", () => {
    const options = createQueryClient().defaultQueryOptions({
      queryKey: ["journaled"],
      queryFn: () => 1,
      persister: journal,
    });
    expect(options.networkMode).toBe("online");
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
