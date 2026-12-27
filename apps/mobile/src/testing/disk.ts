/**
 * A disk of bytes for tests of code that reads and writes files a piece at a time (`./files` is one of
 * text): `jest.mock("expo-file-system", () => require("#/testing/disk").fileSystem)`.
 */

/** What is on the disk, by path. */
export const disk = new Map<string, Uint8Array>();

/** The size of every piece that went between the disk and JavaScript: each is in memory as a whole. */
export const crossed: number[] = [];

class Entry {
  readonly path: string;
  constructor(...parts: (string | Entry)[]) {
    this.path = parts
      .map((part) => (typeof part === "string" ? part.replace("file:///", "") : part.path))
      .join("/");
  }
  get name() {
    return this.path.split("/").pop() ?? "";
  }
  get uri() {
    return `file:///${this.path}`;
  }
  get parentDirectory() {
    return new Directory(this.path.split("/").slice(0, -1).join("/"));
  }
}

class Directory extends Entry {
  get exists() {
    return [...disk.keys()].some((path) => path.startsWith(`${this.path}/`));
  }
  create() {}
  delete() {
    for (const path of disk.keys()) if (path.startsWith(`${this.path}/`)) disk.delete(path);
  }
}

class File extends Entry {
  static downloadFileAsync = jest.fn();
  get exists() {
    return disk.has(this.path);
  }
  get size() {
    return disk.get(this.path)?.length ?? 0;
  }
  create() {
    if (this.exists) throw new Error(`${this.path} exists`);
    disk.set(this.path, new Uint8Array());
  }
  delete() {
    disk.delete(this.path);
  }
  open() {
    const { path } = this;
    const held = () => disk.get(path) ?? new Uint8Array();
    return {
      offset: 0,
      async readBytes(length: number) {
        const bytes = held().slice(this.offset, this.offset + length);
        this.offset += bytes.length;
        crossed.push(bytes.length);
        return bytes;
      },
      async writeBytes(bytes: Uint8Array) {
        const grown = new Uint8Array(Math.max(held().length, this.offset + bytes.length));
        grown.set(held());
        grown.set(bytes, this.offset);
        disk.set(path, grown);
        this.offset += bytes.length;
        crossed.push(bytes.length);
      },
      close() {},
    };
  }
}

export const fileSystem = {
  Paths: { document: "documents", cache: "cache" },
  FileMode: { ReadOnly: "r", WriteOnly: "w" },
  Directory,
  File,
};
