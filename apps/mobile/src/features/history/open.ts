import { openHref } from "#/features/navigation/tabs-under";
import { webScreenHref } from "#/features/web/handoff";
import { screenFor } from "#/seams/links";

/** Opens a path of the server's (`/places/<id>`) where the app has it: its own screen, else the web one. */
export const openPath = (path: string) => openHref(screenFor(path) ?? webScreenHref(path));
