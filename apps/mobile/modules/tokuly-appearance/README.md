# tokuly-appearance

A local Expo module (autolinked from `apps/mobile/modules`, Android only) for two things React Native's `Appearance`
does not do.

## The device's theme, while the app is in the background

It has no JS side: `useColorScheme` answers as before.

React Native learns of a change from its activity, and Android tells an activity that is not on screen only when it is
back there. So the app came back in the old theme, and turned under the person's eyes once JavaScript had drawn
everything again. The process itself is told at once (`ComponentCallbacks` of the application): with that the app has
turned before it is seen. When the person chose light or dark in the app's settings, nothing is told.

## The splash, in the theme chosen in the app

The system draws the splash before anything of the app runs, so it has to know the choice already.
`startIn("light" | "dark" | null)` (`src/platform/start-theme.android.ts`, called by
`src/features/settings/account-theme.tsx`) gives it to
[`UiModeManager.setApplicationNightMode`](https://developer.android.com/reference/android/app/UiModeManager#setApplicationNightMode(int)),
which Android remembers for the app until it is told otherwise or the app's data is cleared; `null` takes the choice
away again. That is there since Android 12. Before it the splash is in the device's theme, whatever was chosen: there
is nothing to tell. iOS has nothing like it either.

No third-party code. iOS tells an app in the background by itself (it takes its pictures of both for the app switcher).
