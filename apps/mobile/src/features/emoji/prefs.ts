import { useEffect } from "react";
import { create } from "zustand";
import { readKept, writeKept } from "#/platform/kept";

const KEPT = "emoji-show-sensitive";

const useStore = create<{ shown: boolean }>(() => ({ shown: false }));
let asked = false;

/** Whether emoji flagged as sensitive are shown as they are (blurred otherwise): kept on this device, as the web keeps it per browser. */
export function useShowSensitive(): boolean {
  useEffect(() => {
    if (asked) return;
    asked = true;
    void readKept(KEPT).then((kept) => useStore.setState({ shown: kept === "1" }));
  }, []);
  return useStore((state) => state.shown);
}

export function setShowSensitive(shown: boolean): void {
  asked = true;
  writeKept(KEPT, shown ? "1" : "0");
  useStore.setState({ shown });
}
