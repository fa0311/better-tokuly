import { useWidgetFollowsMap } from "./follow";

/** The home-screen widget keeps up with the map while someone is signed in, on every screen. */
export default function WidgetBackground() {
  useWidgetFollowsMap();
  return null;
}
