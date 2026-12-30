package app.tokuly.appearance

import android.app.UiModeManager
import android.content.ComponentCallbacks
import android.content.Context
import android.content.res.Configuration
import android.os.Build
import androidx.appcompat.app.AppCompatDelegate
import com.facebook.react.bridge.ReactContext
import com.facebook.react.modules.appearance.AppearanceModule
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Tells React Native's `Appearance` of the device's light and dark also while no activity is started, and Android
 * of the theme chosen in the app, in which it draws the splash.
 */
class TokulyAppearanceModule : Module() {
  private var application: Context? = null

  private val listener = object : ComponentCallbacks {
    override fun onConfigurationChanged(newConfig: Configuration) = tell()

    @Deprecated("Asked for by the interface")
    override fun onLowMemory() = Unit
  }

  private fun tell() {
    val application = application ?: return
    // Light or dark as the account chose it is no news of the device's.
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

    /** Android remembers it for the app's next starts; null: they are in the device's. Before Android 12 it has no such memory. */
    Function("startIn") { theme: String? ->
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S)
        appContext.reactContext
          ?.getSystemService(UiModeManager::class.java)
          ?.setApplicationNightMode(
            when (theme) {
              "light" -> UiModeManager.MODE_NIGHT_NO
              "dark" -> UiModeManager.MODE_NIGHT_YES
              // Takes the app's own choice away (`UiModeManagerService`): by the device's setting, not by the hour.
              else -> UiModeManager.MODE_NIGHT_AUTO
            }
          )
      Unit
    }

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
