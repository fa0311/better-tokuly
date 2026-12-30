package app.tokuly.windowkeyboard

import android.annotation.SuppressLint
import android.content.Context
import android.view.ViewGroup
import com.reactnativekeyboardcontroller.views.EdgeToEdgeViewRegistry
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView

class TokulyWindowKeyboardModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyWindowKeyboard")

    View(WindowKeyboardView::class) {}
  }
}

/**
 * Stands, empty, in a window that React Native did not open (a sheet of Compose), for as long as it is open.
 * Android tells of the keyboard, and of the field that has the focus, only in the window they are in, and
 * `react-native-keyboard-controller` knows by itself only the app's window and those of `Modal`: this
 * one tells it of the window the view stands in.
 */
@SuppressLint("ViewConstructor")
class WindowKeyboardView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private var leave: (() -> Unit)? = null

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    leave?.invoke()
    leave = (rootView as? ViewGroup)?.let { EdgeToEdgeViewRegistry.get()?.followWindow(it) }
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    leave?.invoke()
    leave = null
  }
}
