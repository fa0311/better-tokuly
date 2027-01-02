import { Code, ConnectError } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { type FirstRead, notRead, triedAgain, unreadBecause } from "./first-read";

const read = (state: Partial<FirstRead>): FirstRead => ({
  isPending: false,
  isLoadingError: false,
  isFetching: false,
  error: null,
  refetch: () => {},
  ...state,
});
const loading = read({ isPending: true });
const failed = read({ isLoadingError: true, error: new ConnectError("no", Code.Unavailable) });
const gone = read({ isLoadingError: true, error: new ConnectError("no", Code.NotFound) });

describe("why a read has nothing to show", () => {
  it("tells what is on its way, what failed and what is not there apart", () => {
    expect(unreadBecause(read({}))).toBeUndefined();
    expect(unreadBecause(loading)).toBe("loading");
    expect(unreadBecause(failed)).toBe("failed");
    expect(unreadBecause(gone)).toBe("gone");
  });

  it("leaves what is on screen when a later read fails, unless the thing is gone", () => {
    const later = (code: Code) => read({ error: new ConnectError("no", code) });
    expect(notRead(later(Code.Unavailable))).toBe(false);
    expect(notRead(later(Code.NotFound))).toBe(true);
    expect(notRead(later(Code.PermissionDenied))).toBe(true);
  });

  it("tells of a read that failed whether it is read again, and of no other", () => {
    const again = { ...failed, isFetching: true };
    expect(triedAgain(again)).toBe(true);
    expect(triedAgain(read({}), again)).toBe(true);
    expect(triedAgain(failed)).toBe(false);
    expect(triedAgain({ ...loading, isFetching: true })).toBe(false);
    expect(triedAgain(read({ isFetching: true }))).toBe(false);
  });

  it("says of several reads what matters most", () => {
    expect(unreadBecause(read({}), loading)).toBe("loading");
    expect(unreadBecause(loading, failed)).toBe("failed");
    expect(unreadBecause(failed, gone)).toBe("gone");
  });
});
