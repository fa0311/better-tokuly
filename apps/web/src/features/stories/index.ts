/**
 * What the stories (記憶) feature shares with other features.
 *
 *   <DayRow />                                      // the row of rings above ともだち
 *   <StoryRing user={user}>{avatar}</StoryRing>     // a face that plays the person's stories
 *   <ProfileHighlights user={user} isSelf />        // highlights on a profile
 *   openStoryViewer([{ user, posts }])              // play them full screen from anywhere
 */
export { ProfileHighlights } from "./highlights";
export { DayRow, StoryRing } from "./tray";
export { openStoryViewer, type ViewerReel } from "./viewer-store";
