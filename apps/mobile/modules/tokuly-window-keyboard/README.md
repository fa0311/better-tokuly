# tokuly-window-keyboard (Android)

A view that stands, empty, in a window React Native did not open: the sheets' (`src/components/native-sheet.android.tsx`,
Compose's `ModalBottomSheet`). Android tells of the keyboard and of the focused field only inside the window
they are in. `react-native-keyboard-controller` listens in the app's window and in React Native's `Modal`; while this
view is in a window it listens there too (`followWindow`, from our patch in `patches/`), so that everything of
`src/components/keyboard.tsx` holds in a sheet as it does on a page.
