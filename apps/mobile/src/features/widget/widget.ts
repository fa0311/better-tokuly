import { create } from "zustand";
import { activeTokenStore } from "#/features/session/vault";
import { api } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";
import { homeWidgets } from "#/platform/home-widget";
import {
  fetchWidgetFace,
  readWidget,
  removeWidget,
  widgetFace,
  writeWidget,
} from "#/platform/widget-files";
import { drawWidget } from "./drawing";
import { notSharing, parseSnapshot, type Snapshot } from "./snapshot";

/** The widget's name in the build (`app.config.ts`). */
const WIDGET = "Friends";

/** Whether there is a widget on a home screen: without one nothing is kept for it. */
export const usePlaced = create<{ placed: boolean }>(() => ({ placed: false }));

export async function lookForWidgets(): Promise<boolean> {
  const placed = homeWidgets !== null && (await homeWidgets.getWidgetInfo(WIDGET)).length > 0;
  if (usePlaced.getState().placed !== placed) usePlaced.setState({ placed });
  return placed;
}

export const readSnapshot = (): Snapshot | null => parseSnapshot(readWidget());

/** Whether nobody is signed in here, known also before a session was resumed. */
async function nobodyIn(): Promise<boolean> {
  const { status } = api().session.state;
  if (!SERVER_URL || status === "signedOut") return true;
  return status === "unknown" && !(await activeTokenStore.get());
}

let drawing: Promise<void> = Promise.resolve();

/**
 * Draws every widget again, one drawing after the other: what is kept at that moment, its ages as
 * of now. So nobody who was taken out of the snapshot is drawn after that.
 */
export function redraw(): Promise<void> {
  const draw = async () => {
    if (!homeWidgets) return;
    const signedOut = await nobodyIn();
    await homeWidgets.requestWidgetUpdate({
      widgetName: WIDGET,
      renderWidget: (box) =>
        drawWidget({ box, snapshot: readSnapshot(), signedOut, face: widgetFace, now: Date.now() }),
    });
  };
  drawing = drawing.then(draw).catch((error) => console.warn("Could not draw the widget.", error));
  return drawing;
}

/** Goes up when all of it is removed: a picture still on its way then is not kept. */
let removals = 0;

/** Keeps `snapshot` and draws it, then once more with the faces (`snapshotOf`) that were not here yet. */
export async function show(snapshot: Snapshot, faces = new Map<string, string>()): Promise<void> {
  const then = removals;
  writeWidget(JSON.stringify(snapshot), new Set(faces.keys()));
  await redraw();
  const missing = [...faces].filter(([name]) => !widgetFace(name));
  const came = await Promise.all(
    missing.map(([name, url]) => fetchWidgetFace(url, name, () => then === removals)),
  );
  if (came.some(Boolean)) await redraw();
}

export const showNotSharing = (sessionId: string): Promise<void> => show(notSharing(sessionId));

/** Takes everybody off the widget and off the device. */
export function clearWidget(): Promise<void> {
  if (!homeWidgets) return Promise.resolve();
  removals += 1;
  removeWidget();
  return redraw();
}

/** The same, unless what is kept is of the account in use. */
export async function clearUnlessOf(sessionId: string): Promise<void> {
  const snapshot = readSnapshot();
  if (snapshot && snapshot.sessionId !== sessionId) await clearWidget();
}
