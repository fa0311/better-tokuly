/**
 * What the history feature shares with ふりかえり (`#/features/lookback`), whose days hold it, and
 * with other features:
 *
 *   const outing = useOuting(date);                 // where the caller was that day
 *   <OutingMap outing={outing} /> <OutingStory outing={outing} />
 *   <DayMemoEditor date={date} memo={memo} />       // the day's words and photos
 *   <DeleteHistoryDialog date={date} … />           // deleting the day, a range or everything
 *   decodePolyline(day.pathPolyline)                // [{ lat, lng }, …] of an encoded path
 */
export { decodePolyline, formatDay, parseDay } from "@tokuly/core/history";
export { DeleteHistoryDialog } from "./delete-history";
export { DayMemoEditor } from "./memo";
export { OutingMap, OutingStory, useOuting } from "./outing";
