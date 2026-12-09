import { useMediaQuery } from "#/lib/media-query";

/** A pointer that hovers and a keyboard at hand: where shortcuts are worth advertising. */
export const useHasKeyboard = () => useMediaQuery("(hover: hover) and (pointer: fine)");
