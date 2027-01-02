import { useSegments } from "expo-router";
import { useEffect } from "react";
import { setClientErrorRoute } from "./client-errors";

/** Keeps the pattern of the screen in front for the reports. For the root layout. */
export function useClientErrorRoute(): void {
  const segments = useSegments();
  useEffect(() => setClientErrorRoute(`/${segments.join("/")}`), [segments]);
}
