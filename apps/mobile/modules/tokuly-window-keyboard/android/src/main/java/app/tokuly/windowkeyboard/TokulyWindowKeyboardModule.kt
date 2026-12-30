package app.tokuly.windowkeyboard

import android.annotation.SuppressLint
import android.content.Context
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import com.facebook.react.views.textinput.ReactEditText
import com.reactnativekeyboardcontroller.views.EdgeToEdgeViewRegistry
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView

class TokulyWindowKeyboardModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyWindowKeyboard")

    View(WindowKeyboardView::class) {}

    /** The keyboard is up again for this field, with the caret where it is now, as soon as its window is the one in front. */
    AsyncFunction("typeOn") { field: Int ->
      appContext.findView<ReactEditText>(field)?.let { input ->
        val (start, end) = input.selectionStart to input.selectionEnd
        OnceInFront(input) {
          input.requestFocusFromJS()
          // The focus puts the caret where the field was tapped last.
          if (start in 0..input.length() && end in 0..input.length()) input.setSelection(start, end)
        }
      }
      Unit
    }.runOnQueue(Queues.MAIN)
  }
}

/**
 * Runs `then` once, when the window `view` is in has the focus: now, or when what is over it has gone, or when the
 * view is in a window again (a sheet put away has none). Android shows the keyboard for no other window.
 */
private class OnceInFront(private val view: View, private val then: () -> Unit) :
  View.OnAttachStateChangeListener, ViewTreeObserver.OnWindowFocusChangeListener {
  private var window: ViewTreeObserver? = null

  init {
    view.addOnAttachStateChangeListener(this)
    if (view.isAttachedToWindow) onViewAttachedToWindow(view)
  }

  override fun onViewAttachedToWindow(v: View) {
    if (view.hasWindowFocus()) onWindowFocusChanged(true)
    else window = view.viewTreeObserver.also { it.addOnWindowFocusChangeListener(this) }
  }

  override fun onViewDetachedFromWindow(v: View) = leaveWindow()

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    if (!hasFocus) return
    leaveWindow()
    view.removeOnAttachStateChangeListener(this)
    // Not now: the keyboard hears of the window's focus after its views do.
    view.post(then)
  }

  private fun leaveWindow() {
    window?.takeIf { it.isAlive }?.removeOnWindowFocusChangeListener(this)
    window = null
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
