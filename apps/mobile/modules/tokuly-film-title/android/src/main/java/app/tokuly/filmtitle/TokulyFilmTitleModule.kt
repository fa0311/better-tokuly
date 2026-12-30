package app.tokuly.filmtitle

import android.app.Activity
import android.app.Application
import android.os.Bundle
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** expo-video's own: the module has no way to be told of it. */
private const val FULL_SCREEN = "expo.modules.video.FullscreenPlayerActivity"

/** Gives every film that opens full screen its title. */
class TokulyFilmTitleModule : Module() {
  private val watcher = object : Application.ActivityLifecycleCallbacks {
    // Not as it is created: its views are made after that.
    override fun onActivityStarted(activity: Activity) {
      if (activity.javaClass.name == FULL_SCREEN) FilmTitle.addTo(activity)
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

    OnCreate {
      application = appContext.reactContext?.applicationContext as? Application
      application?.registerActivityLifecycleCallbacks(watcher)
    }
    OnDestroy {
      application?.unregisterActivityLifecycleCallbacks(watcher)
    }
  }
}
