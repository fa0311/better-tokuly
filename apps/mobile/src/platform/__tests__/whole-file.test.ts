import * as v from "valibot";
import { fileSystem, files } from "#/testing/files";
import { keepOnly, readKept, removeKept, writeKept } from "../kept";
import { readQueue, writeQueue } from "../transfer";
import { readWidget, writeWidget } from "../widget-files";

jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);

/**
 * Runs `write` in an app that ends at its `step`-th change of the disk: a text is cut in the middle,
 * and nothing after it happens. Answers whether it ended before it was done.
 */
function endsAt(step: number, write: () => void): boolean {
  const { prototype } = fileSystem.File;
  const { writeSync } = prototype;
  let changes = 0;
  const spies = (["writeSync", "delete", "renameTo"] as const).map((name) => {
    const change = prototype[name] as (this: unknown, ...args: unknown[]) => void;
    return jest.spyOn(prototype, name).mockImplementation(function (this: never, ...args) {
      changes += 1;
      if (changes < step) return change.apply(this, args);
      if (changes === step && name === "writeSync")
        writeSync.call(this, String(args[0]).slice(0, String(args[0]).length / 2));
      throw new Error("the app ended");
    });
  });
  try {
    write();
  } catch {
    // `writeQueue` tells its caller.
  }
  for (const spy of spies) spy.mockRestore();
  return changes >= step;
}

const WRITERS = [
  {
    what: "what was typed and not sent",
    write: (text: string) => writeKept("s.main.drafts", text),
    read: () => readKept("s.main.drafts"),
    path: "documents/kept/s.main.drafts",
  },
  {
    what: "the posts on their way",
    write: (text: string) => writeQueue([text]),
    read: async () => (await readQueue(v.string()))[0] ?? null,
    path: "documents/uploads/queue.json",
  },
  {
    what: "what the widget shows",
    write: (text: string) => writeWidget(text, new Set()),
    read: async () => readWidget(),
    path: "documents/widget/shown.json",
  },
];

beforeEach(() => files.clear());

describe.each(WRITERS)("$what", ({ write, read, path }) => {
  it("is the text before or the new one, wherever the app ends while it writes", async () => {
    const found: (string | null)[] = [];
    for (let step = 1; ; step += 1) {
      files.clear();
      write("before, as a whole");
      const ended = endsAt(step, () => write("the new one, as a whole"));
      found.push(await read());
      // The next run writes over whatever was left.
      write("the next run's");
      expect(await read()).toBe("the next run's");
      expect([...files.keys()]).toEqual([path]);
      if (!ended) break;
    }
    expect(found[0]).toBe("before, as a whole");
    expect(found.at(-1)).toBe("the new one, as a whole");
    expect(new Set(found).size).toBe(2);
  });

  it("is kept when the run after one that ended is cut off as well", async () => {
    for (let first = 1; first <= 5; first += 1)
      for (let second = 1; second <= 7; second += 1) {
        files.clear();
        write("before, as a whole");
        endsAt(first, () => write("the new one, as a whole"));
        const held = await read();
        endsAt(second, () => write("the one after it, as a whole"));
        expect([held, "the one after it, as a whole"]).toContain(await read());
      }
  });

  it("written by an earlier version of the app is read", async () => {
    write("as it is today");
    const text = files.get(path)!;
    files.clear();
    files.set(path, text);
    expect(await read()).toBe("as it is today");
  });
});

describe("a kept file whose write was cut off", () => {
  /** Every state a cut write leaves behind. */
  const left = [1, 2, 3, 4];

  it.each(left)("is gone as a whole when it is removed (%i)", async (step) => {
    writeKept("a", "before");
    expect(endsAt(step, () => writeKept("a", "after"))).toBe(true);
    removeKept("a");
    expect(files.size).toBe(0);
  });

  it.each(left)("does not come back when its removal is cut off too (%i)", async (step) => {
    writeKept("a", "before");
    endsAt(step, () => writeKept("a", "after"));
    const held = await readKept("a");
    for (let cut = 1; cut <= 3; cut += 1) endsAt(cut, () => removeKept("a"));
    expect([held, "before", null]).toContain(await readKept("a"));
    removeKept("a");
    expect(files.size).toBe(0);
  });

  it.each(left)("stays or goes with the account it is of (%i)", async (step) => {
    for (const name of ["stays", "goes"]) {
      writeKept(name, "before");
      endsAt(step, () => writeKept(name, "after"));
    }
    const held = await readKept("stays");
    keepOnly((name) => name === "stays");
    expect(await readKept("stays")).toBe(held);
    expect([...files.keys()].filter((path) => path.includes("goes"))).toEqual([]);
  });
});
