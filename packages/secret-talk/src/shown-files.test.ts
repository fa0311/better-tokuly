import { describe, expect, it, vi } from "vitest";
import { UnreadableFile } from "./files";
import type { ExternalPart } from "./payload";
import { ShownFiles } from "./shown-files";
import { noSecrets, type SecretState } from "./state";

const MB = 1024 * 1024;
const ref = (messageId: string, assetId = "a") => ({ conversationId: "c", messageId, assetId });

function setUp(open: (messageId: string) => Promise<number>) {
  let state: SecretState = noSecrets();
  let made = 0;
  const live = new Set<string>();
  const files = new ShownFiles({
    open: async ({ messageId }) => ({
      content: new Blob().stream(),
      part: { size: await open(messageId) } as ExternalPart,
    }),
    address: async () => {
      made += 1;
      live.add(`address:${made}`);
      return `address:${made}`;
    },
    release: (address) => live.delete(address),
    change: (update) => {
      state = { ...state, ...update(state) };
    },
  });
  return { files, live, made: () => made, of: (message: string) => state.files[`${message}/a`] };
}

describe("the files on the screen", () => {
  it("have one address for all that show them, kept for the way back while there is room", async () => {
    const { files, live, made, of } = setUp(async () => 20 * MB);
    const both = [files.show(ref("m")), files.show(ref("m"))];
    expect(of("m")).toEqual({ state: "loading" });
    expect(await Promise.all(both)).toEqual(["address:1", "address:1"]);
    files.hide(ref("m"));
    files.hide(ref("m"));
    expect(await files.show(ref("m"))).toBe("address:1");
    files.hide(ref("m"));
    // Two that nothing shows are more than is kept: the older one goes.
    await files.show(ref("n"));
    expect(live.size).toBe(2);
    files.hide(ref("n"));
    expect([...live]).toEqual(["address:2"]);
    expect(of("m")).toBeUndefined();
    expect(made()).toBe(2);
  });

  it("are tried again when they failed, and never when they cannot be shown", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    let down = true;
    const open = vi.fn(async (message: string) => {
      if (message === "gone") throw new UnreadableFile("gone");
      if (down) throw new Error("no connection");
      return 1;
    });
    const { files, of } = setUp(open);
    await Promise.all([files.show(ref("m")), files.show(ref("gone"))]);
    expect(of("m")).toEqual({ state: "failed" });
    expect(of("gone")).toEqual({ state: "gone" });
    // What failed stays said while it is tried again; opened anew, it loads.
    const again = files.retry(ref("m"));
    expect(of("m")).toEqual({ state: "failed", trying: true });
    await again;
    expect(of("m")).toEqual({ state: "failed" });
    files.hide(ref("m"));
    const anew = files.show(ref("m"));
    expect(of("m")).toEqual({ state: "loading" });
    await anew;
    down = false;
    files.retryAll();
    await vi.waitFor(() => expect(of("m")?.state).toBe("shown"));
    await files.retry(ref("gone"));
    expect(open).toHaveBeenCalledTimes(5);
    vi.restoreAllMocks();
  });

  it("leave at once when asked to, but for those on the screen", async () => {
    const { files, live, of } = setUp(async () => 1);
    await files.show(ref("seen"));
    await files.show(ref("left"));
    files.hide(ref("left"));
    expect(live.size).toBe(2);
    files.dropHidden();
    expect(live.size).toBe(1);
    expect(of("seen")?.state).toBe("shown");
    expect(of("left")).toBeUndefined();
  });

  it("leave when their message is unsent, also while they are being read", async () => {
    let finish: (size: number) => void = () => {};
    const { files, live, of } = setUp((message) =>
      message === "slow"
        ? new Promise((resolve) => {
            finish = resolve;
          })
        : Promise.resolve(1),
    );
    await files.show(ref("m"));
    const slow = files.show(ref("slow"));
    files.forget(["m", "slow"]);
    finish(1);
    expect(await slow).toBeUndefined();
    expect(live.size).toBe(0);
    expect(of("m")).toBeUndefined();
    expect(of("slow")).toBeUndefined();
    await files.show(ref("n"));
    files.close();
    expect(live.size).toBe(0);
  });
});
