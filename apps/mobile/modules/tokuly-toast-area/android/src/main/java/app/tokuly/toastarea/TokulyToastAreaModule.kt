package app.tokuly.toastarea

import android.annotation.SuppressLint
import android.content.Context
import android.view.MotionEvent
import android.view.View
import android.view.ViewParent
import com.facebook.react.uimanager.PointerEvents
import com.facebook.react.uimanager.ReactPointerEventsView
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
  }
}

/**
 * The area toasts are laid out in, over the content of a window. A touch that begins on a toast is
 * the toast's until it ends; one beside them goes to what lies under the area.
 */
@SuppressLint("ViewConstructor")
class ToastAreaView(context: Context, appContext: AppContext) :
  ExpoView(context, appContext), ReactPointerEventsView {
  /** React Native's own hit test finds the toasts and never the area. */
  override val pointerEvents = PointerEvents.BOX_NONE

  /** The gesture root in it has the area's size, and no `pointerEvents` of its own to set from JavaScript. */
  override fun onViewAdded(child: View) {
    super.onViewAdded(child)
    (child as? ReactViewGroup)?.pointerEvents = PointerEvents.BOX_NONE
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    if (event.actionMasked == MotionEvent.ACTION_DOWN) {
      // Kept from the gesture root too: it takes every touch it sees after a swipe it recognised.
      if (TouchTargetHelper.findTargetTagForTouch(event.x, event.y, this) == id) return false
      // Said now, before the finger moves: Compose's sheet takes a vertical drag as soon as it moves.
      // Asked of the React root and not of the parent: a gesture root in between (the app's own, a
      // full-screen modal's) would take it for a native view's claim and cancel the toast's gestures.
      (RootViewUtil.getRootView(this) as? ViewParent)?.requestDisallowInterceptTouchEvent(true)
    }
    return super.dispatchTouchEvent(event)
  }
}
