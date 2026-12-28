# tokuly-timers

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that keeps JavaScript's timers running
while something needs them. The JS side is `src/platform/timers.android.ts`.

React Native stops every timer while the app's activity is paused: in the background, and behind each question of the
system, such as the one before the screen is shared. LiveKit's connection answers for itself with a ping on such a
timer, so a question left open for fifteen seconds ended the connection of a call. The timers go on while a headless
task runs, so the module starts one, and JavaScript ends it.

No third-party code: React Native's own `HeadlessJsTaskContext` only.
