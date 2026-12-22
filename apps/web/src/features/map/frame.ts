import { createContext, use } from "react";

/**
 * The element the map and everything over it are drawn in (`MapScreen`): sheets over the map are
 * drawn into it, and what covers the map is measured against it.
 */
export const MapFrame = createContext<HTMLElement | null>(null);

export const useMapFrame = (): HTMLElement | null => use(MapFrame);
