import { requireOptionalNativeModule } from "expo";
import { AppRegistry } from "react-native";

const TASK = "TokulyTimers";

/** `modules/tokuly-timers`; in a build from before it, timers stop with the app. */
const native = requireOptionalNativeModule<{ start(task: string, id: string): Promise<void> }>(
  "TokulyTimers",
);

/** Who needs the timers now, and what ends the task of each. */
const holders = new Map<string, () => void>();
let last = 0;

AppRegistry.registerHeadlessTask(
  TASK,
  () =>
    ({ id }: { id: string }) =>
      new Promise<void>((end) => {
        // Let go of before the task had started: it ends at once.
        if (holders.has(id)) holders.set(id, end);
        else end();
      }),
);

/** `timers.ts` says what this is for. */
export function keepTimers(): () => void {
  const id = String(++last);
  holders.set(id, () => {});
  void native?.start(TASK, id);
  return () => {
    const end = holders.get(id);
    holders.delete(id);
    end?.();
  };
}
