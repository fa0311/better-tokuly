/**
 * Kept queries (`./persist`) live this long in memory unwatched, or a session would write back less than it restored.
 * On its own: what every page loads asks for it, and `./persist` brings chat's API with it.
 */
export const KEPT_GC_MS = 24 * 60 * 60 * 1000;
