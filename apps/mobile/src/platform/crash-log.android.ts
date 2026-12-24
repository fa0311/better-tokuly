import { requireOptionalNativeModule } from "expo";
import type { Crash } from "./crash-log";

export type { Crash } from "./crash-log";

/** `modules/tokuly-crash-log`; a build from before it has nothing to tell. */
const crashLog = requireOptionalNativeModule<{ take(): Promise<Crash[]> }>("TokulyCrashLog");

export const takeCrashes = async (): Promise<Crash[]> => (await crashLog?.take()) ?? [];
