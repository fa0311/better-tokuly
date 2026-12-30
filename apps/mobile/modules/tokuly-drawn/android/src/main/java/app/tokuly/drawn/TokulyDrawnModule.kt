package app.tokuly.drawn

import android.annotation.SuppressLint
import android.content.Context
import android.view.ViewTreeObserver
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView

class TokulyDrawnModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyDrawn")

    View(DrawnView::class) {
      Events("onDrawn")
    }
  }
}

/** Says when it has left its window, and when it is in one again and about to be drawn there. */
@SuppressLint("ViewConstructor")
class DrawnView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val onDrawn by EventDispatcher()

  /** The window it waits for: a view that is off its window has another observer. */
  private var window: ViewTreeObserver? = null

  /** The window calls this once everything in it is attached and laid out, right before it draws. */
  private val aboutToDraw = ViewTreeObserver.OnPreDrawListener {
    stopWaiting()
    onDrawn(mapOf("drawn" to true))
    true
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    window = viewTreeObserver.also { it.addOnPreDrawListener(aboutToDraw) }
    // A window with nothing new to show would not draw.
    invalidate()
  }

  override fun onDetachedFromWindow() {
    stopWaiting()
    onDrawn(mapOf("drawn" to false))
    super.onDetachedFromWindow()
  }

  private fun stopWaiting() {
    window?.takeIf { it.isAlive }?.removeOnPreDrawListener(aboutToDraw)
    window = null
  }
}
