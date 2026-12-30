import { Code, ConnectError } from "@connectrpc/connect";
import { errorReason } from "@tokuly/api";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signOutSessions } from "./devices";

vi.mock("@tokuly/api", async (original) => ({
  ...(await original<typeof import("@tokuly/api")>()),
  errorReason: vi.fn(),
}));

const refused = new ConnectError("no", Code.PermissionDenied);
const gone = new ConnectError("gone", Code.NotFound);

describe("signOutSessions", () => {
  beforeEach(() => {
    vi.mocked(errorReason).mockImplementation((error) =>
      error === gone ? "SESSION_NOT_FOUND" : "PERMISSION_DENIED",
    );
  });

  const answering = (answers: Record<string, Error | undefined>) => {
    const asked: string[] = [];
    const revokeSession = async ({ sessionId = "" }: { sessionId?: string }) => {
      asked.push(sessionId);
      const error = answers[sessionId];
      if (error) throw error;
      return {} as never;
    };
    return { asked, accounts: { revokeSession } };
  };

  it("takes one that left meanwhile as signed out", async () => {
    const { asked, accounts } = answering({ a: gone });
    await signOutSessions(accounts, [{ id: "a" }, { id: "b" }]);
    expect(asked).toEqual(["a", "b"]);
  });

  it("tries every one before it tells of a refusal", async () => {
    const { asked, accounts } = answering({ a: refused });
    await expect(signOutSessions(accounts, [{ id: "a" }, { id: "b" }])).rejects.toBe(refused);
    expect(asked).toEqual(["a", "b"]);
  });
});
