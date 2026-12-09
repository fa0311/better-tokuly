/**
 * What the notifications area shares with other features.
 *
 * Anything the server hands out as a "path in the app" (a notification's
 * `path`, a realtime event's target) is opened with these, so every feature
 * lands on the same page for the same path:
 *
 *   const open = useOpenTargetPath();
 *   <button onClick={() => open(event.path)}>…</button>
 */

/** Push on this browser, on / off / why not, and the devices that receive pushes. Loads where it is shown. */
import { onDemand } from "#/components/on-demand";

export const PushCard = onDemand(
  () => import("./settings/push-card").then((module) => module.PushCard),
  "notice",
  "spinner",
);
export { openTargetPath, resolveTargetPath, type Target, useOpenTargetPath } from "./target";
