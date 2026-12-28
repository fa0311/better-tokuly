/**
 * What the quest feature shares with other features: a person's level and title, small enough to
 * sit next to a name.
 *
 *   <LevelChip userId={user.id} />      // "Lv.12"; nothing while loading or when they hide their progress
 *   <TitleBadge userId={user.id} />     // the title (称号) they wear; nothing when they wear none
 *
 * Both read one cached lookup per person (kept for five minutes), so they suit headers and short
 * lists, not a feed of hundreds of different people.
 */
export { LevelChip, TitleBadge } from "./chips";
