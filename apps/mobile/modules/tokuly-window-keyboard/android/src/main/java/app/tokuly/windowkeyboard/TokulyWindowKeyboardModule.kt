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

    // Its view is what is told of the keyboard in its window; before, the page was.
    Constant("ownKeyboard") { true }

    // A build from before the second view does not have it.
    Constant("pageUnder") { true }

    // A second view of a module goes by its class.
    View(PageUnderView::class) {
      Prop("covered") { view: PageUnderView, covered: Boolean -> view.covered = covered }
    }

    /** The keyboard is up again for this field, with the caret where it is now, as soon as its window is the one in front. */
    AsyncFunction("typeOn") { field: Int ->
      appContext.findView<ReactEditText>(field)?.let { input ->
        val caret = input.selectionStart to input.selectionEnd
        val words = input.text.toString()
        OnceInFront(input) {
          // Other words were put in it meanwhile (a message to edit): the caret is where they left it.
          val (start, end) =
            if (input.text.toString() == words) caret else input.selectionStart to input.selectionEnd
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
  private var window: ViewGroup? = null

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    leave?.invoke()
    window?.let(sheets::remove)
    window = rootView as? ViewGroup
    window?.let(sheets::add)
    leave = window?.let { EdgeToEdgeViewRegistry.get()?.followWindow(it, this) }
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    leave?.invoke()
    leave = null
    window?.let(sheets::remove)
    window = null
  }
}

/** The windows of the sheets that are up, the one opened last at the end. */
private val sheets = mutableListOf<ViewGroup>()

/**
 * Stands, empty, in the page a sheet or a full-screen modal is opened from. While that is up (`covered`) Android gives
 * no view of the page, nor of a sheet under it, the focus by itself.
 *
 * A key typed in the window on top (a keyboard's own, or one an input method sends as a key) ends Android's touch
 * mode, in every window, and a window where nothing has the focus then gives it to the first view in sight that may. A
 * text field keeps it from there on, and Android brings the keyboard up for it once its window is in front again.
 */
@SuppressLint("ViewConstructor")
class PageUnderView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  /** The windows under it, found as it opens: its own is not there yet. */
  private var under: List<StillWindow>? = null
  private var holds = false

  var covered = false
    set(value) {
      field = value
      settle()
    }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    settle()
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    settle()
  }

  private fun settle() {
    val hold = covered && isAttachedToWindow
    if (hold != holds) {
      holds = hold
      if (hold) {
        val windows = under ?: (listOfNotNull(rootView as? ViewGroup) + sheets).map(::StillWindow)
        under = windows
        windows.forEach(StillWindow::hold)
      } else {
        under?.forEach(StillWindow::release)
      }
    }
    if (!covered) under = null
  }
}

/**
 * While held, the end of the touch mode moves no focus in this window. Android tells of it right before it looks for a
 * view to give the focus to, and finds none that may have it. Only for that moment: a field that is given the focus by the
 * app, as the overlay closes, gets it.
 */
private class StillWindow(private val window: ViewGroup) : ViewTreeObserver.OnTouchModeChangeListener {
  fun hold() = window.viewTreeObserver.addOnTouchModeChangeListener(this)

  fun release() = window.viewTreeObserver.removeOnTouchModeChangeListener(this)

  override fun onTouchModeChanged(isInTouchMode: Boolean) {
    val before = window.descendantFocusability
    // Two overlays may hold it.
    if (isInTouchMode || before == ViewGroup.FOCUS_BLOCK_DESCENDANTS) return
    window.descendantFocusability = ViewGroup.FOCUS_BLOCK_DESCENDANTS
    window.post { window.descendantFocusability = before }
  }
}
