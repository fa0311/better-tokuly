import type { ClientErrorReport } from "@tokuly/core/client-errors";
import { Directory, File, Paths } from "expo-file-system";

/**
 * Error reports on their way, each a small file in the app's own storage until the server has it:
 * an error that ends the app ends the request with it. A report is cleaned before it is written.
 * Nothing here throws: a disk that refuses costs a report.
 */
const root = () => new Directory(Paths.document, "error-reports");

/** More than these are not kept: a phone that is offline for long. */
const MAX_KEPT = 10;

export interface PendingReport {
  /** The server it is for: another one's operator is never told. */
  server: string;
  report: ClientErrorReport;
}

let count = 0;

/** Writes `pending` down at once; the answer forgets it again. */
export function keepReport(pending: PendingReport): () => void {
  try {
    const directory = root();
    if (!directory.exists) directory.create({ idempotent: true, intermediates: true });
    if (directory.list().length >= MAX_KEPT) return () => {};
    const file = new File(directory, `${Date.now()}-${count++}.json`);
    file.writeSync(JSON.stringify(pending));
    return () => forget(file);
  } catch {
    return () => {};
  }
}

/** What an earlier run left, taken out: whoever sends it keeps it again. */
export function takeReports(): PendingReport[] {
  try {
    const directory = root();
    if (!directory.exists) return [];
    return directory.list().flatMap((file) => {
      if (!(file instanceof File)) return [];
      let pending: PendingReport[] = [];
      try {
        pending = [JSON.parse(file.textSync()) as PendingReport];
      } catch {
        // Cut short while it was written.
      }
      forget(file);
      return pending;
    });
  } catch {
    return [];
  }
}

function forget(file: File): void {
  try {
    if (file.exists) file.delete();
  } catch {
    // Sent once more at the next start.
  }
}
