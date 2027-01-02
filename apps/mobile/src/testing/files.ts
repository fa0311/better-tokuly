/**
 * The app's own storage for tests: `jest.mock("expo-file-system", () => require("#/testing/files").fileSystem)`.
 * Files are text, kept by their path for the whole test file (a "cold start" finds them again);
 * `files` is what is on the disk.
 */
export const files = new Map<string, string>();

const join = (parts: unknown[]) =>
  parts
    .map((part) =>
      typeof part === "string" ? part.replace("file:///", "") : (part as { path: string }).path,
    )
    .join("/");

class Directory {
  readonly path: string;
  constructor(...parts: unknown[]) {
    this.path = join(parts);
  }
  get name() {
    return this.path.split("/").pop() ?? "";
  }
  get exists() {
    return [...files.keys()].some((path) => path.startsWith(`${this.path}/`));
  }
  get uri() {
    return `file:///${this.path}`;
  }
  create() {}
  delete() {
    for (const path of files.keys()) if (path.startsWith(`${this.path}/`)) files.delete(path);
  }
  list() {
    const inside = [...files.keys()].flatMap((path) =>
      path.startsWith(`${this.path}/`) ? [path.slice(this.path.length + 1).split("/")] : [],
    );
    const entries = new Map(
      inside.map(([name, ...rest]) => [
        name,
        rest.length ? new Directory(this, name) : new File(this, name),
      ]),
    );
    return [...entries.values()];
  }
}

class File {
  readonly path: string;
  constructor(...parts: unknown[]) {
    this.path = join(parts);
  }
  get name() {
    return this.path.split("/").pop() ?? "";
  }
  get uri() {
    return `file:///${this.path}`;
  }
  get exists() {
    return files.has(this.path);
  }
  get size() {
    return files.get(this.path)?.length ?? 0;
  }
  async copy(to: File) {
    const text = files.get(this.path);
    if (text === undefined) throw new Error(`${this.path} is not there`);
    files.set(to.path, text);
  }
  create() {
    files.set(this.path, "");
  }
  async text() {
    return files.get(this.path) ?? "";
  }
  textSync() {
    return files.get(this.path) ?? "";
  }
  writeSync(text: string) {
    files.set(this.path, text);
  }
  /** In the steps of the real one: what is in the way goes first. */
  moveSync(to: File, { overwrite = false } = {}) {
    if (to.exists) {
      if (!overwrite) throw new Error(`${to.path} exists`);
      to.delete();
    }
    this.renameTo(to);
  }
  /** The system's own rename, in one step; the object follows its file. */
  renameTo(to: File) {
    const text = files.get(this.path);
    if (text === undefined) throw new Error(`${this.path} is not there`);
    files.set(to.path, text);
    files.delete(this.path);
    (this as { path: string }).path = to.path;
  }
  write(text: string) {
    files.set(this.path, text);
  }
  delete() {
    files.delete(this.path);
  }
}

export const fileSystem = { Paths: { document: "documents", cache: "cache" }, Directory, File };
