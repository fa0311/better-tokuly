// The staff console's own pieces, for the pages other areas have inside it (`admin-section.ts`): a page of the
// console is drawn with these, whichever area it is of. Not in `index.ts`, which the rest of the app loads.
export { formatDateTime } from "./format";
export { ConsolePage, Section } from "./ui/console-page";
export { useIsWide } from "./ui/hooks";
export { type Tone, ToneChip } from "./ui/tone";
export { UserCell } from "./ui/user";
