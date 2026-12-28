# tokuly-on-screen

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that says whether any window of the app is on
screen. The JS side is `src/platform/on-screen.android.ts`.

React Native's `AppState` follows one activity. A full-screen video has an activity of its own, and a small window
(picture-in-picture) or a question of the system pauses the app's: each time `AppState` says "background" while the
person looks at the app. Android counts the started activities of the whole process (`ProcessLifecycleOwner`), which is
what "on screen" means; it turns false when the person leaves for another app or locks the phone.

No third-party code: AndroidX's `lifecycle-process`, which expo-notifications already brings.
