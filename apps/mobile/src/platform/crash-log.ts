/** How the app ended when JavaScript could not tell. */
export interface Crash {
  /** The exception's class, the signal of native code, or `ANR` for an app that hung. */
  name: string;
  /** `at package.Class.method(File.kt:12)`, a line each; empty where the system gives none. */
  stack: string;
  /** The app's version that crashed; empty when unknown. */
  release: string;
}

/** The crashes since the last call, each told once. Android only (`crash-log.android.ts`). */
export const takeCrashes = (): Promise<Crash[]> => Promise.resolve([]);
