import { useAppInFront } from "#/lib/app-state";
import { useScreenInFront } from "#/lib/screen-in-front";

/** Whether the map is what the person looks at: nothing on it moves or asks otherwise. */
export function useWatched(): boolean {
  const app = useAppInFront();
  const screen = useScreenInFront();
  return app && screen;
}
