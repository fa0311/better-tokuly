package app.tokuly.onscreen

import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ProcessLifecycleOwner
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.launch

/** Says whether any window of the app is on screen, and when that changes. */
class TokulyOnScreenModule : Module() {
  private val watcher = object : DefaultLifecycleObserver {
    override fun onStart(owner: LifecycleOwner) = say(true)
    override fun onStop(owner: LifecycleOwner) = say(false)
  }

  private fun say(onScreen: Boolean) = sendEvent("onChange", mapOf("onScreen" to onScreen))

  override fun definition() = ModuleDefinition {
    Name("TokulyOnScreen")

    Events("onChange")

    Function("isOnScreen") {
      ProcessLifecycleOwner.get().lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)
    }

    // Observers are added and removed on the main thread only. Adding one tells it the state of now.
    OnStartObserving {
      appContext.mainQueue.launch { ProcessLifecycleOwner.get().lifecycle.addObserver(watcher) }
    }
    OnStopObserving {
      appContext.mainQueue.launch { ProcessLifecycleOwner.get().lifecycle.removeObserver(watcher) }
    }
  }
}
