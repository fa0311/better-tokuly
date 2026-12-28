package app.tokuly.timers

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.jstasks.HeadlessJsTaskConfig
import com.facebook.react.jstasks.HeadlessJsTaskContext
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Starts the headless task whose running keeps JavaScript's timers going while the app is paused. */
class TokulyTimersModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyTimers")

    /** Runs the task registered as `task` for the holder `id`; it lasts until its promise settles. */
    AsyncFunction("start") { task: String, id: String ->
      val context = appContext.reactContext as ReactContext
      val data = Arguments.createMap().apply { putString("id", id) }
      // No time limit, and allowed while the app is in front, where a call starts.
      HeadlessJsTaskContext.getInstance(context).startTask(HeadlessJsTaskConfig(task, data, 0, true))
    }.runOnQueue(Queues.MAIN)
  }
}
