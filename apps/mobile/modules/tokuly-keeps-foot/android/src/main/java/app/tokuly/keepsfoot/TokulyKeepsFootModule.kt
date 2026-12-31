package app.tokuly.keepsfoot

import android.annotation.SuppressLint
import android.content.Context
import android.view.View
import com.facebook.react.views.scroll.ReactScrollView
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView

class TokulyKeepsFootModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyKeepsFoot")

    View(KeepsFootView::class) {
      Prop("scroller") { view: KeepsFootView, tag: Int? -> view.follow(tag) }
    }
  }
}

/** Stands beside a list, in the same window, and keeps the foot of it. It draws nothing itself. */
@SuppressLint("ViewConstructor")
class KeepsFootView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private var kept: KeptFoot? = null

  /** `tag`: React's, of a list that is mounted. */
  fun follow(tag: Int?) {
    kept?.stop()
    kept = tag?.let { rootView.findViewById<View>(it) as? ReactScrollView }?.let(::KeptFoot)
  }
}

private class KeptFoot(private val list: ReactScrollView) :
  View.OnLayoutChangeListener, View.OnScrollChangeListener {
  private var height = list.height

  /** Where in its content the list ends to the eye. */
  private var foot = list.scrollY + height

  init {
    list.addOnLayoutChangeListener(this)
    list.setOnScrollChangeListener(this)
  }

  fun stop() {
    list.removeOnLayoutChangeListener(this)
    list.setOnScrollChangeListener(null)
  }

  override fun onScrollChange(v: View, x: Int, y: Int, oldX: Int, oldY: Int) {
    // With another height than the one known here it is the layout that moves it: a list that got taller at its end is
    // brought back to its end. `onLayoutChange` follows.
    if (list.height == height) foot = y + height
  }

  override fun onLayoutChange(
    v: View,
    left: Int,
    top: Int,
    right: Int,
    bottom: Int,
    oldLeft: Int,
    oldTop: Int,
    oldRight: Int,
    oldBottom: Int,
  ) {
    val before = height
    height = bottom - top
    if (height == before) return
    // Its first height, or a turned phone, where every row gets another height too: there is no foot to keep.
    if (before > 0 && height > 0 && right - left == oldRight - oldLeft) {
      val to = foot - height
      // On its way somewhere for JavaScript: that goes on. A flick of the finger goes on from the new place.
      if (list.getFlingAnimator().isRunning) list.scrollTo(list.scrollX, to)
      else list.scrollToPreservingMomentum(list.scrollX, to)
    }
    foot = list.scrollY + height
  }
}
