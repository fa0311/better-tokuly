# tokuly-drawn

A local Expo module (autolinked from `apps/mobile/modules`, Android only): a view of no size that says when it leaves
its window (`onDrawn` with `drawn: false`), and when it is in one again, laid out and about to be drawn (`drawn: true`).
`src/platform/drawn.android.tsx` is its only user.

A page under another is taken off the window. React Native says neither that nor its end to JavaScript, the focus of
the navigation comes before the page is back, and how many frames lie between the two depends on the phone. The app's
list has to know: Android keeps the row being read where it is only while the list is in a window
(`MaintainVisibleScrollPositionHelper`), so a list takes no new rows until then (`src/components/list.tsx`).

iOS has no need of it: there the row is kept as the new ones are mounted, in a window or not.

No third-party code.
