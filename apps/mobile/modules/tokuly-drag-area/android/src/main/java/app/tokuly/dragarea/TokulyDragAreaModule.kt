package app.tokuly.dragarea

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Rect
import androidx.core.view.ViewCompat
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView

class TokulyDragAreaModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TokulyDragArea")

    View(DragAreaView::class) {}
  }
}

/** A drag that begins here is not the system's back gesture, also at the edge of the screen. */
@SuppressLint("ViewConstructor")
class DragAreaView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    super.onLayout(changed, left, top, right, bottom)
    ViewCompat.setSystemGestureExclusionRects(this, listOf(Rect(0, 0, right - left, bottom - top)))
  }
}
