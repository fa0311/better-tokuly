import { type RefObject, useEffect, useRef, useState } from "react";

/**
 * The time of a recording in the browser: `follow` a session before it is started, and it ends at
 * `limit` seconds; `end` when it is dealt with. The seconds count from the moment the browser says
 * it records, not from the press: on a busy device a camera takes a second or two to begin, and a
 * clip of two seconds counted from the press came out half as long, or empty. `ranFull` says it
 * went to its limit: a busy device also stops late, so such a file may be longer than the limit.
 */
export function useRecordingClock(
  recorder: RefObject<MediaRecorder | null>,
  limit: number | undefined,
) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const began = useRef<number | null>(null);
  const secondsOf = () => (began.current === null ? 0 : (Date.now() - began.current) / 1000);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      const seconds = secondsOf();
      setElapsed(limit ? Math.min(seconds, limit) : seconds);
      if (limit && seconds >= limit && recorder.current?.state === "recording")
        recorder.current.stop();
    }, 200);
    return () => clearInterval(timer);
  }, [recording, limit]);

  return {
    recording,
    elapsed,
    follow: (session: MediaRecorder) => {
      began.current = null;
      setElapsed(0);
      setRecording(true);
      session.addEventListener("start", () => {
        began.current = Date.now();
      });
    },
    end: () => {
      setRecording(false);
      setElapsed(0);
    },
    ranFull: () => limit !== undefined && secondsOf() >= limit,
  };
}
