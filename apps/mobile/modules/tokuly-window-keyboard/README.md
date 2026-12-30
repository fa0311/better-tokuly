# tokuly-window-keyboard (Android)

The keyboard in the windows over the page, and in the one that comes to the front again.

## The view

A view that stands, empty, in a window over the page: a sheet's (`src/components/native-sheet.android.tsx`, Compose's
`ModalBottomSheet`) and a full-screen modal's (React Native's `Modal`). Android tells of the keyboard and of the focused
field only inside the window they are in, and `react-native-keyboard-controller` listens in the app's; while this
view is in a window it listens there too (`followWindow`, from our patch in `patches/`), so that everything of
`src/components/keyboard.tsx` holds in a sheet as it does on a page.

What it hears it tells this view, and `OwnKeyboard` (`src/components/window-keyboard.android.tsx`), around everything the
window draws, hands it to what is in there. The library by itself tells its one view, the page, of every window: the
page's foot then went down with the keyboard as an overlay opened, and up again with it as that closed. Now the page
hears nothing while something is over it. When that has gone, Android brings the keyboard back to the field that had it,
moving, and the page is told once, at the start of that movement, where it will stand; at once if no field has the
focus, and after three seconds if no keyboard has come (`resume` in the patch).

## The page under an overlay

A second view, `PageUnderView`, stands in the page a sheet or a full-screen modal is opened from. A key typed in the
window on top ends Android's touch mode in every window, and a window where nothing has the focus then gives it to the
first view in sight: where that is a text field, it kept the focus and the keyboard came up over the page once the
overlay was gone. While the overlay is up, the window of the page (and of a sheet under it) finds no view to give it to at
that moment (`OnTouchModeChangeListener`, `descendantFocusability`; React Native has neither). Only at that moment: what
the app itself gives the focus to, such as the field of a reply as the message's sheet closes, gets it.

## `typeOn(field)`

Brings the keyboard back to a field, with its caret where it is, once the window the field is in has the focus: after
a question over it (`discardsUnsent` in `src/components/confirm.tsx`), or as a message's sheet closes on "reply" or "edit"
(`focus` of `src/components/message/field.ts`). Android shows the keyboard only for the
window that has the focus
([waiting for it](https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/visibility)), and
JavaScript hears nothing of that; a sheet that was put away has no window at all until it is back.
