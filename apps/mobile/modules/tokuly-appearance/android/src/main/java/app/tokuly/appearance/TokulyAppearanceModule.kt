package app.tokuly.appearance

import android.content.ComponentCallbacks
import android.content.Context
import android.content.res.Configuration
import androidx.appcompat.app.AppCompatDelegate
import com.facebook.react.bridge.ReactContext
import com.facebook.react.modules.appearance.AppearanceModule
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Tells React Native's `Appearance` of the device's light and dark also while no activity is started. */
class TokulyAppearanceModule : Module() {
  private var application: Context? = null

  private val listener = object : ComponentCallbacks {
    override fun onConfigurationChanged(newConfig: Configuration) = tell()

    @Deprecated("Asked for by the interface")
    override fun onLowMemory() = Unit
  }

  private fun tell() {
    val application = application ?: return
    // Light or dark as the account chose it is laid over the activity only: the application still has the device's.
    when (AppCompatDelegate.getDefaultNightMode()) {
      AppCompatDelegate.MODE_NIGHT_YES, AppCompatDelegate.MODE_NIGHT_NO -> return
    }
    val react = appContext.reactContext as? ReactContext ?: return
    if (!react.hasActiveReactInstance()) return
    // Says nothing when it said the same before, so the activity's own call later on changes nothing.
    react.getNativeModule(AppearanceModule::class.java)?.onConfigurationChanged(application)
  }

  override fun definition() = ModuleDefinition {
    Name("TokulyAppearance")

    OnCreate {
      application = appContext.reactContext?.applicationContext
      application?.registerComponentCallbacks(listener)
    }

    OnDestroy {
      application?.unregisterComponentCallbacks(listener)
      application = null
    }
  }
}
