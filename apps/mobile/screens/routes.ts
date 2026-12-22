import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** The app's folder. */
export const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** A file of `app/`, as Expo Router reads it. */
export interface ScreenFile {
  /** Relative to `app`, as on disk (`(app)/notes/[id].tsx`). */
  file: string;
  /** The address, with `[param]` segments (`/notes/[id]`): groups and `index` are not part of it. */
  path: string;
  /** Its parameters, in order. */
  params: string[];
  /** A navigator other screens render inside (`_layout.tsx`), not a screen of its own. */
  layout: boolean;
}

/** The address Expo Router gives a file of `app/`. */
export function pathOf(file: string): string {
  const segments = file
    .replace(/\.tsx?$/, "")
    .split("/")
    .filter((segment) => !/^\(.*\)$/.test(segment) && segment !== "index");
  return `/${segments.join("/")}`;
}

function filesUnder(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? filesUnder(join(folder, entry.name)).map((file) => `${entry.name}/${file}`)
      : [entry.name],
  );
}

/** Every file of `app/` with its address, from the folder itself: Expo Router's routes are its files. */
export function screenFiles(): ScreenFile[] {
  return filesUnder(join(appRoot, "app"))
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => {
      const path = pathOf(file);
      return {
        file,
        path,
        params: [...path.matchAll(/\[(?:\.\.\.)?(\w+)\]/g)].map((match) => match[1] ?? ""),
        layout: /(^|\/)_layout\.tsx?$/.test(file),
      };
    })
    .sort((a, b) => a.file.localeCompare(b.file));
}
