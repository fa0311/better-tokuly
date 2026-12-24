import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { describe, expect, it, vi } from "vitest";
import { orHeld, startingFrom } from "./held";

const key = ["thing", "1"];
const unavailable = () => Promise.reject(new ConnectError("down", Code.Unavailable));

/** The thing as a screen reads it: what `queryFn` came to over what the list holds. */
async function read(queryFn: () => Promise<string>, held: () => string | undefined) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const observer = new QueryObserver<string>(client, {
    queryKey: key,
    queryFn,
    staleTime: 60_000,
    ...startingFrom(held),
  });
  const first = observer.getCurrentResult().data;
  const stop = observer.subscribe(() => {});
  await vi.waitFor(() => expect(observer.getCurrentResult().isFetching).toBe(false));
  const { data, isLoadingError, isError } = observer.getCurrentResult();
  stop();
  return { first, data, isLoadingError, isError };
}

describe("startingFrom", () => {
  it("keeps the list's row when the thing's own read fails", async () => {
    expect(await read(unavailable, () => "row")).toEqual({
      first: "row",
      data: "row",
      isLoadingError: false,
      isError: true,
    });
  });

  it("reads the thing at once", async () => {
    expect(
      await read(
        async () => "own",
        () => "row",
      ),
    ).toMatchObject({ first: "row", data: "own" });
  });

  it("is a failed read like any other where no list holds the thing", async () => {
    expect(await read(unavailable, () => undefined)).toMatchObject({
      first: undefined,
      data: undefined,
      isLoadingError: true,
    });
  });
});

describe("orHeld", () => {
  const nothing = undefined as string | undefined;
  const failed = (code: Code) => ({ data: nothing, error: new ConnectError("", code) });

  it("draws what the read brought, before and after a failure what the list holds", () => {
    expect(orHeld({ data: "own", error: null }, () => "row")).toBe("own");
    expect(orHeld({ data: nothing, error: null }, () => "row")).toBe("row");
    expect(orHeld(failed(Code.Unavailable), () => "row")).toBe("row");
  });

  it("draws nothing once the server says the thing is not there", () => {
    expect(orHeld(failed(Code.NotFound), () => "row")).toBeUndefined();
    expect(orHeld(failed(Code.PermissionDenied), () => "row")).toBeUndefined();
  });
});
