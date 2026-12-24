# tokuly-crash-log

A local Expo module (autolinked from `apps/mobile/modules`) that remembers how the app's process ended when
JavaScript could not tell: an exception nothing caught in Kotlin or Java, a crash of native code, or the system
ending an app that no longer answered. The JS side is `src/platform/crash-log.android.ts`; the next start reports
them with the app's other errors (`src/lib/client-errors.ts`), under the same switch in the privacy settings.

- **Kotlin and Java**: a handler for uncaught exceptions, set before the app's own code runs (`CrashLogProvider`),
  writes the exception's class and frames to a file and passes on to the handler that was there. The message is
  never written: it may hold what somebody typed. An error of JavaScript that ends the app is left out, since
  JavaScript kept it already. The release build keeps names (`extraProguardRules` in
  `app.config.ts`), so a frame names its class and function without a mapping file; the line in the app's own
  classes is not known, since R8 numbers them anew.
- **Native code and an app that hangs** (Android 11 and later): the system's own record
  (`ActivityManager.getHistoricalProcessExitReasons`). Of native code it gives the signal (`SIGSEGV`) without
  frames, of a hang (`ANR`) the frames of the main thread.
- iOS has none of this.

No third-party code: the platform's own APIs only.
