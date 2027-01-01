/** The spans the best threads can be of. Apart from `./boards`, as the route that reads the address loads with every page. */

/** The shortest first. */
export const BOARD_WINDOWS = ["day", "week", "month", "year", "all"] as const;
export type BoardWindow = (typeof BOARD_WINDOWS)[number];
