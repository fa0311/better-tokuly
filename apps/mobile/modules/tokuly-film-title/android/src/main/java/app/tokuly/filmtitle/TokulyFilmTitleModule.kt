package app.tokuly.filmtitle

import android.app.Activity
import android.app.Application
import android.os.Bundle
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.video.player.VideoPlayer

/** expo-video's own: the module has no way to be told of it. */
private const val FULL_SCREEN = "expo.modules.video.FullscreenPlayerActivity"

/** Gives every film that opens full screen its title, or says why its controls are not this person's. */
class TokulyFilmTitleModule : Module() {
  private val watcher = object : Application.ActivityLifecycleCallbacks {
    // Not as it is created: its views are made after that.
    override fun onActivityStarted(activity: Activity) {
      if (activity.javaClass.name == FULL_SCREEN) FilmWords.addTo(activity)
    }

    override fun onActivityCreated(activity: Activity, state: Bundle?) = Unit
    override fun onActivityResumed(activity: Activity) = Unit
    override fun onActivityPaused(activity: Activity) = Unit
    override fun onActivityStopped(activity: Activity) = Unit
    override fun onActivitySaveInstanceState(activity: Activity, state: Bundle) = Unit
    override fun onActivityDestroyed(activity: Activity) = Unit
  }

  private var application: Application? = null

  override fun definition() = ModuleDefinition {
    Name("TokulyFilmTitle")

    // Why the film of this player is not this person's to drive; `null` once it is.
    AsyncFunction("hold") { player: VideoPlayer, reason: String? ->
      FilmWords.hold(player.player, reason)
    }.runOnQueue(Queues.MAIN)

    OnCreate {
      application = appContext.reactContext?.applicationContext as? Application
      application?.registerActivityLifecycleCallbacks(watcher)
    }
    OnDestroy {
      application?.unregisterActivityLifecycleCallbacks(watcher)
    }
  }
}
