# tokuly-toast-area

A local Expo module (autolinked from `apps/mobile/modules`, Android only) with
one view: the area toasts are laid out in. The JS side is
`src/components/toast-area.android.tsx`; every toast of the app is drawn in it
(`src/components/toast.tsx`).

A sheet is Compose's `ModalBottomSheet`, which takes a vertical drag as soon as
the finger moves and cancels the touch for everything inside it. Only a view
that asks for the touch when it begins (`requestDisallowInterceptTouchEvent`)
keeps it; JavaScript answers too late for a quick flick, and the gesture
library does not ask. So the area asks, for touches that begin on a toast, and
leaves every other touch to what lies under it. The toasts' swipe and buttons
are the gesture library's, in a gesture root inside the area.

iOS needs none of it: its toasts are in a window above the sheets.
