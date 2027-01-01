import { create } from "zustand";

/** How many times each person stopped being a friend while the app ran. */
const useGone = create<{ times: Record<string, number> }>(() => ({ times: {} }));

/** A friendship ended: what plays of theirs closes, and nothing more of theirs plays. */
export const storiesGone = (userId: string): void =>
  useGone.setState(({ times }) => ({
    times: { ...times, [userId]: (times[userId] ?? 0) + 1 },
  }));

const timesNow = () => useGone.getState().times;

/** Which people have gone since `from` (`goneMark`), when their posts were read. */
export function useGoneSince(from: Record<string, number>): (userId?: string) => boolean {
  const { times } = useGone();
  return (userId = "") => times[userId] !== from[userId];
}
export const goneMark = timesNow;
