# tokuly-appearance

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that has React Native's `Appearance` hear of
the device's light and dark while the app is in the background. It has no JS side: `useColorScheme` answers as before.

React Native learns of a change from its activity, and Android tells an activity that is not on screen only when it is
back there. So the app came back in the old theme, and turned under the person's eyes once JavaScript had drawn
everything again. The process itself is told at once (`ComponentCallbacks` of the application): with that the app has
turned before it is seen. When the person chose light or dark in the app's settings, nothing is told.

No third-party code. iOS tells an app in the background by itself (it takes its pictures of both for the app switcher).
