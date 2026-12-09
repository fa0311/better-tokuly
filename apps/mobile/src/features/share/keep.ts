import { Directory, File, Paths } from "expo-file-system";
import type { Shared } from "./shared";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Copies the shared files where they stay until they are sent: the system's copies go when the
 * share is let go (and by themselves after a day), and an upload may still be on its way then.
 * Copies older than a day are swept on the way. A file that cannot be copied is used where it is.
 */
export async function keepShared(shared: Shared): Promise<Shared> {
  if (shared.files.length === 0) return shared;
  const root = new Directory(Paths.cache, "shared");
  try {
    if (root.exists)
      for (const entry of root.list())
        if (entry instanceof Directory && Date.now() - Number(entry.name) > DAY_MS) entry.delete();
  } catch {
    // Swept next time.
  }
  const folder = new Directory(root, String(Date.now()));
  const files = await Promise.all(
    shared.files.map(async (file, index) => {
      try {
        folder.create({ idempotent: true, intermediates: true });
        const kept = new File(folder, `${index}-${file.name.replace(/[^\w.-]+/g, "_")}`);
        await new File(file.uri).copy(kept);
        return { ...file, uri: kept.uri };
      } catch {
        return file;
      }
    }),
  );
  return { ...shared, files };
}
