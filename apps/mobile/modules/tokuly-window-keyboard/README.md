# tokuly-window-keyboard (Android)

The keyboard in windows React Native did not open, and in the one that comes to the front again.

## The view

A view that stands, empty, in a window React Native did not open: the sheets' (`src/components/native-sheet.android.tsx`,
Compose's `ModalBottomSheet`). Android tells of the keyboard and of the focused field only inside the window
they are in. `react-native-keyboard-controller` listens in the app's window and in React Native's `Modal`; while this
view is in a window it listens there too (`followWindow`, from our patch in `patches/`), so that everything of
`src/components/keyboard.tsx` holds in a sheet as it does on a page.

## The page under an overlay

A second view, `PageUnderView`, stands in the page a sheet or a full-screen modal is opened from. While that is up, the
views of the page (and of a sheet under it) cannot take the focus; one that has it keeps it. A key typed in the window on
top ends Android's touch mode in every window, and a window where nothing has the focus then gives it to the first view
in sight: where that is a text field, it kept the focus and the keyboard came up over the page once the overlay was
gone. React Native has no property for it (`descendantFocusability` of the window's root).

## `typeOn(field)`

Brings the keyboard back to a field, with its caret where it is, once the window the field is in has the focus: after
a question over it (`discardsUnsent` in `src/components/confirm.tsx`). Android shows the keyboard only for the
window that has the focus
([waiting for it](https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/visibility)), and
JavaScript hears nothing of that; a sheet that was put away has no window at all until it is back.
