package app.tokuly.applanguage

import android.app.LocaleManager
import android.content.ComponentCallbacks
import android.content.Context
import android.content.res.Configuration
import android.content.res.Resources
import android.os.Build
import android.os.LocaleList
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.os.LocaleListCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.launch

/** The language Android shows this app in: its dialogs, its own words, and the choice in its settings. */
class TokulyAppLanguageModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  /** Android's own memory of an app's language; there since Android 13. */
  private val manager: LocaleManager?
    get() =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU)
        context.getSystemService(LocaleManager::class.java)
      else null

  private val watcher = object : ComponentCallbacks {
    override fun onConfigurationChanged(configuration: Configuration) = sendEvent("onChange")

    @Deprecated("Android calls it no more")
    override fun onLowMemory() = Unit
  }
  private var watched: Context? = null

  override fun definition() = ModuleDefinition {
    Name("TokulyAppLanguage")

    Events("onChange")

    Constant("remembered") { Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU }

    /** The language chosen for the app, here or in the system's settings; null when it follows the device's. */
    Function("chosen") {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU)
        manager?.applicationLocales?.takeUnless { it.isEmpty }?.get(0)?.toLanguageTag()
      else null
    }

    Function("choose") { language: String? ->
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU)
        manager?.applicationLocales = LocaleList.forLanguageTags(language ?: "")
      else
        // AppCompat gives it to the windows open now and to those that open later in this run.
        appContext.mainQueue.launch {
          AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(language ?: ""))
        }
      Unit
    }

    /** The device's own languages, whatever is chosen for the app. */
    Function("device") {
      val locales =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) manager?.systemLocales
        else null
      (locales ?: Resources.getSystem().configuration.locales).let { all ->
        List(all.size()) { all.get(it).toLanguageTag() }
      }
    }

    OnStartObserving {
      if (watched == null) watched = context.also { it.registerComponentCallbacks(watcher) }
    }
    OnStopObserving { stop() }
    OnDestroy { stop() }
  }

  private fun stop() {
    watched?.unregisterComponentCallbacks(watcher)
    watched = null
  }
}
