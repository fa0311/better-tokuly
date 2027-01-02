import { File } from "expo-file-system";

/**
 * A small text file that is written again and again and is whole at every moment: an app that ends
 * while it writes finds the text before, or the new one, never half of one. Every file the app
 * writes over goes through here.
 *
 * The text is written beside the file (`.writing`), and has the name `.whole` once all of it is
 * there. Only then does it take the file's place, which is two steps: `expo-file-system` removes
 * the file that is there before it renames. So `.writing` is never read, and a `.whole` that is
 * there is newer than the file.
 *
 * It is the app ending that this is for. A phone that loses its power may lose what the system had
 * not yet put on the disk.
 */
const WRITING = ".writing";
const WHOLE = ".whole";

/** A new object each time: one that moves a file follows it. */
const beside = (file: File, ending: string) => new File(file.uri + ending);

function takePlace(file: File): void {
  const whole = beside(file, WHOLE);
  if (whole.exists) whole.moveSync(file, { overwrite: true });
}

/** Writes `text` over `file`, whose folder is there. Throws when the disk refuses: the text before stays. */
export function writeWhole(file: File, text: string): void {
  // Left by a run that ended between the two steps.
  takePlace(file);
  const writing = beside(file, WRITING);
  writing.writeSync(text);
  writing.moveSync(beside(file, WHOLE));
  takePlace(file);
}

/** Where the last whole text of `file` is, or `null` when there is none. */
export function wholeOf(file: File): File | null {
  const whole = beside(file, WHOLE);
  if (whole.exists) return whole;
  return file.exists ? file : null;
}

/** Deletes `file` and what is beside it; itself last, or what is beside it would stand for it. */
export function deleteWhole(file: File): void {
  for (const each of [beside(file, WHOLE), beside(file, WRITING), file])
    if (each.exists) each.delete();
}

/** The name of the file that `name` in its folder belongs to: its own, or that of the one it is beside. */
export function wholeName(name: string): string {
  const ending = [WRITING, WHOLE].find((each) => name.endsWith(each));
  return ending ? name.slice(0, -ending.length) : name;
}
