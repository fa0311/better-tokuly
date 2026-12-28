# tokuly-toast-area

A local Expo module (autolinked from `apps/mobile/modules`, Android only) with
the area toasts are laid out in, as two views. The JS side is
`src/components/toast-area.android.tsx`; every toast of the app is drawn in one
of them (`src/components/toast.tsx`). The toasts' swipe and buttons are the
gesture library's, in a gesture root inside the area; a touch beside a toast goes
to what lies under it.

- **The area of a page** lies in the React tree, over the page. What scrolls
  takes a vertical drag as soon as the finger moves, and only a view that asks
  for the touch when it begins (`requestDisallowInterceptTouchEvent`) keeps it;
  JavaScript answers too late for a quick flick, and the gesture library does not
  ask. So the area asks, for touches that begin on a toast.
- **The area of a sheet** (`WindowToastAreaView`): a sheet is Compose's `ModalBottomSheet`, in
  a window over the whole screen in which React Native draws only the sheet. A
  toast drawn there lay on the sheet's own choices. So the view stays in the sheet
  as an empty anchor and hosts its children in a view added to that window, as
  React Native's `Modal` does: the toasts stand at the top of the screen, above
  the sheet, and Compose never sees their touches.

iOS needs none of it: its toasts are in a window above the sheets.
