import { stillThere, toggled } from "@tokuly/core/meet";
import { create } from "zustand";
import { useLocations } from "#/stores/locations";
import { useMapUi } from "./ui-store";

/** Who is picked on the live map to meet halfway (`@tokuly/core/meet`); `null` while nobody picks. */
export const useMeet = create<{ picked: readonly string[] | null }>(() => ({ picked: null }));

export const isMeeting = (): boolean => useMeet.getState().picked !== null;
export const useMeeting = (): boolean => useMeet(({ picked }) => picked !== null);

const there = (picked: readonly string[] | null) =>
  stillThere(picked ?? [], useLocations.getState().friends);

/** The map becomes "pick who": with `userId` picked, and whoever was picked already. */
export function startMeet(userId?: string): void {
  useMapUi.getState().close();
  useMeet.setState(({ picked }) => {
    const now = there(picked);
    return { picked: userId && !now.includes(userId) ? toggled(now, [userId]) : now };
  });
}

/** Picks these friends, or lets them go. The places found were for others: their sheet closes. */
export function pickToMeet(userIds: readonly string[]): void {
  useMapUi.getState().close();
  useMeet.setState(({ picked }) => ({ picked: picked && toggled(there(picked), userIds) }));
}

/** Exactly these friends are picked. */
export function meetWith(userIds: readonly string[]): void {
  useMapUi.getState().close();
  useMeet.setState(({ picked }) => ({ picked: picked && there(userIds) }));
}

/** The map as it was. */
export function endMeet(): void {
  if (!isMeeting()) return;
  useMeet.setState({ picked: null });
  const { stack } = useMapUi.getState();
  if (stack.some(({ kind }) => kind === "meet"))
    useMapUi.setState({ stack: stack.filter(({ kind }) => kind !== "meet") });
}
