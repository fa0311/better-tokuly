/**
 * Colours of the fog on the map canvas. The map draws with its own style language, which reads neither client's
 * tokens, so they are repeated here: ink for the fog, lime for the edge of what has been uncovered.
 */
export const FOG_COLOURS = {
  light: { fog: "#3a2f6b", fogOpacity: 0.5, edge: "#7c5cff", fresh: "#c6f24e" },
  dark: { fog: "#05040a", fogOpacity: 0.62, edge: "#c6f24e", fresh: "#c6f24e" },
} as const;
