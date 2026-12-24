package app.tokuly.crashlog

import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Hands JavaScript what [CrashLog] remembered. The JS side is `src/platform/crash-log.android.ts`. */
class TokulyCrashLogModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyCrashLog")

    /** How the app ended since the last call, each told once. */
    AsyncFunction("take") {
      CrashLog.take(appContext.reactContext ?: throw Exceptions.ReactContextLost())
    }
  }
}
