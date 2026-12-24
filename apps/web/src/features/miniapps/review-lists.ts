/** The lists of the staff console's mini apps, as its address names them; apart from the screen, whose code the route loads on its own. */
export const REVIEW_LISTS = ["waiting", "published", "taken-down"] as const;
export type ReviewList = (typeof REVIEW_LISTS)[number];
