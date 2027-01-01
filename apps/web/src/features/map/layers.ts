/**
 * What lies over what among the pins, in the map's own stacking context: none of it is ever over
 * what floats on the map. Under these are the places and ends of trips (1-8).
 */
export const PIN_LAYERS = {
  /** People, one over the other by where they stand (`rank`, below 900): the nearer one in front. */
  person: 100,
  stack: 1000,
  /** What people do: the lines between them, and the stickers. */
  ropes: 1001,
  happenings: 1002,
  gathering: 1003,
  sos: 1004,
  open: 1005,
} as const;
