/**
 * How a person's pin is drawn, the same in both apps. `face` is the size of the avatar, by the
 * name both apps' sizes have, and `points` how wide that is.
 */
export const PIN = { face: "lg", points: 64 } as const;

/** Streets are told apart from this zoom on, and there is room for whose pin it is. */
const NAMES_FROM_ZOOM = 13;

/** Whether the pins say whose they are. The one that is open always does. */
export const pinsNamed = (zoom: number): boolean => zoom >= NAMES_FROM_ZOOM;
