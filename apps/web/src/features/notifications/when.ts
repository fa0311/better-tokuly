import { useEffect, useState } from "react";

export {
  type DayBucket,
  dayBucket,
  minutesToTime,
  timeToMinutes,
} from "@tokuly/core/notifications";

/** The current time, re-rendering the caller every `everyMs` so relative times stay true. */
export function useNow(everyMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  return now;
}
