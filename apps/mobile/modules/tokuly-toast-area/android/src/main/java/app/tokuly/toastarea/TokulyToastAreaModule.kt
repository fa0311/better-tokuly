package app.tokuly.toastarea

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Rect
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup
import android.view.ViewParent
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityManager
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
 * A tap on a toast is for what lies under it: a toast has nothing to tap but its button, and it came
 * over the page while the finger was on its way to a row. Until the finger lifts it may still become
 * a swipe, so the toast has the touch first; a finger that lifts where it came down was a tap, and that
 * one is given again to the whole window with the `area` out of the way.
 *
 * `isPage` says whether what lies under a point of the area is something to tap.
 */
private class TapsThrough(private val area: ViewGroup, private val isPage: (MotionEvent) -> Boolean) {
  /** While the tap is given again the area is not there, to any hit test. */
  var out = false
    private set

  private var down: MotionEvent? = null
  private val slop = ViewConfiguration.get(area.context).scaledTouchSlop

  /** Follows a touch that began on a toast; true for the event that ends a tap, which was then handed on. */
  fun took(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        forget()
        if (!onButton(event) && !isExplored() && isPage(event)) down = MotionEvent.obtain(event)
      }
      MotionEvent.ACTION_MOVE -> if (!isStill(event)) forget()
      MotionEvent.ACTION_UP -> {
        val began = down
        if (began != null && isStill(event)) {
          down = null
          giveAgain(began, MotionEvent.obtain(event))
          return true
        }
        forget()
      }
      else -> forget()
    }
    return false
  }

  private fun forget() {
    down?.recycle()
    down = null
  }

  private fun isStill(event: MotionEvent): Boolean {
    val began = down ?: return false
    return Math.hypot((event.x - began.x).toDouble(), (event.y - began.y).toDouble()) <= slop &&
      event.eventTime - event.downTime < ViewConfiguration.getLongPressTimeout()
  }

  private fun onButton(event: MotionEvent): Boolean {
    val tag = TouchTargetHelper.findTargetTagForTouch(event.x, event.y, area)
    var view: View? = area.findViewById(tag)
    while (view != null && view !== area) {
      if (view.isClickable) return true
      view = view.parent as? View
    }
    return false
  }

  /** A screen reader taps in the middle of what it reads out: that tap is meant for the toast. */
  private fun isExplored() =
    (area.context.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager)
      ?.isTouchExplorationEnabled == true

  private fun giveAgain(vararg events: MotionEvent) {
    val window = area.rootView
    val place = IntArray(2).also(area::getLocationInWindow)
    // Not now: the window is still in the middle of the touch that ends here.
    window.post {
      out = true
      try {
        for (event in events) {
          event.offsetLocation(place[0].toFloat(), place[1].toFloat())
          window.dispatchTouchEvent(event)
          event.recycle()
        }
      } finally {
        out = false
      }
    }
  }
}

/** Ends a touch for the views that had it, as one that came to nothing. */
private fun cancelled(event: MotionEvent, dispatch: (MotionEvent) -> Unit) {
  val cancel = MotionEvent.obtain(event)
  cancel.action = MotionEvent.ACTION_CANCEL
  dispatch(cancel)
  cancel.recycle()
}

/**
 * The area toasts are laid out in, over the content of a window. A swipe that begins on a toast is the
 * toast's until it ends, and so is a press of its button; a tap goes to what lies under it
 * (`TapsThrough`), and a touch beside the toasts to what lies under the area.
 */
@SuppressLint("ViewConstructor")
class ToastAreaView(context: Context, appContext: AppContext) :
  ExpoView(context, appContext), ReactPointerEventsView {
  private val taps = TapsThrough(this) { true }

  /** React Native's own hit test finds the toasts and never the area. */
  override val pointerEvents
    get() = if (taps.out) PointerEvents.NONE else PointerEvents.BOX_NONE

  override fun onViewAdded(child: View) {
    super.onViewAdded(child)
    letThrough(child)
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    if (taps.out) return false
    if (event.actionMasked == MotionEvent.ACTION_DOWN) {
      if (!onToast(event, this)) return false
      // Said now, before the finger moves: what scrolls takes a vertical drag as soon as it moves.
      // Asked of the React root and not of the parent: a gesture root in between (the app's own, a
      // full-screen modal's) would take it for a native view's claim and cancel the toast's gestures.
      (RootViewUtil.getRootView(this) as? ViewParent)?.requestDisallowInterceptTouchEvent(true)
    }
    if (taps.took(event)) {
      cancelled(event) { super.dispatchTouchEvent(it) }
      return true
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
  // Beside the sheet nothing can be tapped but what closes it, which nobody means who taps a toast.
  private val over = OverWindow(context) { event ->
    val sheet = Rect()
    (RootViewUtil.getRootView(this) as? View)?.getGlobalVisibleRect(sheet) == true &&
      sheet.contains(event.x.toInt(), event.y.toInt())
  }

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
private class OverWindow(context: Context, isSheet: (MotionEvent) -> Boolean) :
  ReactViewGroup(context), RootView {
  private val taps = TapsThrough(this, isSheet)

  init {
    pointerEvents = PointerEvents.BOX_NONE
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    if (taps.out) return false
    if (event.actionMasked == MotionEvent.ACTION_DOWN && !onToast(event, this)) return false
    if (taps.took(event)) cancelled(event) { super.dispatchTouchEvent(it) }
    else super.dispatchTouchEvent(event)
    // Beside the sheet, under the toast, is what closes it when it is tapped.
    return true
  }

  override fun onChildStartedNativeGesture(childView: View?, ev: MotionEvent) = Unit

  override fun onChildEndedNativeGesture(childView: View, ev: MotionEvent) = Unit

  override fun handleException(t: Throwable) {
    (context as? ReactContext)?.handleException(RuntimeException(t)) ?: throw t
  }
}
