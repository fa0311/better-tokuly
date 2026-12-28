package app.tokuly.toastarea

import android.annotation.SuppressLint
import android.content.Context
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.ViewParent
import android.view.accessibility.AccessibilityEvent
import com.facebook.react.bridge.ReactContext
import com.facebook.react.uimanager.PointerEvents
import com.facebook.react.uimanager.ReactPointerEventsView
import com.facebook.react.uimanager.RootView
import com.facebook.react.uimanager.RootViewUtil
import com.facebook.react.uimanager.TouchTargetHelper
import com.facebook.react.views.view.ReactViewGroup
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView

class TokulyToastAreaModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyToastArea")

    View(ToastAreaView::class) {}

    // A build from before the second view does not have it.
    Constant("overWindow") { true }

    // A second view of a module goes by its class.
    View(WindowToastAreaView::class) {}
  }
}

/** The gesture root in an area has the area's size, and no `pointerEvents` of its own to set from JavaScript. */
private fun letThrough(child: View) {
  (child as? ReactViewGroup)?.pointerEvents = PointerEvents.BOX_NONE
}

/**
 * Whether the touch lands on a toast in `area`. Asked before the gesture root sees it: that one takes
 * every touch it sees after a swipe it recognised.
 */
private fun onToast(event: MotionEvent, area: ViewGroup) =
  TouchTargetHelper.findTargetTagForTouch(event.x, event.y, area) != area.id

/**
 * The area toasts are laid out in, over the content of a window. A touch that begins on a toast is
 * the toast's until it ends; one beside them goes to what lies under the area.
 */
@SuppressLint("ViewConstructor")
class ToastAreaView(context: Context, appContext: AppContext) :
  ExpoView(context, appContext), ReactPointerEventsView {
  /** React Native's own hit test finds the toasts and never the area. */
  override val pointerEvents = PointerEvents.BOX_NONE

  override fun onViewAdded(child: View) {
    super.onViewAdded(child)
    letThrough(child)
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    if (event.actionMasked == MotionEvent.ACTION_DOWN) {
      if (!onToast(event, this)) return false
      // Said now, before the finger moves: what scrolls takes a vertical drag as soon as it moves.
      // Asked of the React root and not of the parent: a gesture root in between (the app's own, a
      // full-screen modal's) would take it for a native view's claim and cancel the toast's gestures.
      (RootViewUtil.getRootView(this) as? ViewParent)?.requestDisallowInterceptTouchEvent(true)
    }
    return super.dispatchTouchEvent(event)
  }
}

/**
 * The same area for a sheet, whose window reaches over the whole screen while React Native draws only
 * in the sheet. This view stays in the sheet, empty, and what React puts in it is drawn over the window
 * from its top edge: the way React Native's own `Modal` hosts its content in a window.
 */
@SuppressLint("ViewConstructor")
class WindowToastAreaView(context: Context, appContext: AppContext) :
  ExpoView(context, appContext), ReactPointerEventsView {
  private val over = OverWindow(context)

  /** Its children are elsewhere: a touch is never looked up through this view. */
  override val pointerEvents = PointerEvents.NONE

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    val window = rootView as? ViewGroup ?: return
    if (over.parent === window) return
    (over.parent as? ViewGroup)?.removeView(over)
    window.addView(
      over,
      ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT),
    )
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    val window = over.parent as? ViewGroup ?: return
    // Not now: the window may be going through its children this moment.
    window.post {
      if (over.parent === window && !(isAttachedToWindow && rootView === window)) window.removeView(over)
    }
  }

  override fun addView(child: View, index: Int, params: ViewGroup.LayoutParams?) {
    over.addView(child, index)
    letThrough(child)
  }

  override fun getChildCount() = over.childCount

  override fun getChildAt(index: Int): View? = over.getChildAt(index)

  override fun removeView(child: View) = over.removeView(child)

  override fun removeViewAt(index: Int) = over.removeViewAt(index)

  // A screen reader finds them where they are drawn.
  override fun addChildrenForAccessibility(outChildren: ArrayList<View>) = Unit

  override fun dispatchPopulateAccessibilityEvent(event: AccessibilityEvent) = false

  // React lays the children out; this view has none of its own.
  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) =
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))

  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit
}

/**
 * Lies over everything of a window. The gesture library needs a `RootView` above its own root, to say
 * that a touch is a gesture's now; no touch is sent to JavaScript from here, since a toast's swipe and
 * buttons are that library's.
 */
@SuppressLint("ViewConstructor")
private class OverWindow(context: Context) : ReactViewGroup(context), RootView {
  init {
    pointerEvents = PointerEvents.BOX_NONE
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    if (event.actionMasked != MotionEvent.ACTION_DOWN) return super.dispatchTouchEvent(event)
    if (!onToast(event, this)) return false
    super.dispatchTouchEvent(event)
    // Under the toast is what closes the sheet when it is tapped.
    return true
  }

  override fun onChildStartedNativeGesture(childView: View?, ev: MotionEvent) = Unit

  override fun onChildEndedNativeGesture(childView: View, ev: MotionEvent) = Unit

  override fun handleException(t: Throwable) {
    (context as? ReactContext)?.handleException(RuntimeException(t)) ?: throw t
  }
}
