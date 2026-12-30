package app.tokuly.filmtitle

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.FrameLayout
import android.widget.TextView
import androidx.annotation.OptIn
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.media3.common.util.UnstableApi
import androidx.media3.ui.PlayerControlView
import androidx.media3.ui.R

/** The title of the film that plays, at the top of media3's controls. */
@OptIn(UnstableApi::class)
@SuppressLint("ViewConstructor")
class FilmTitle private constructor(private val controls: PlayerControlView) :
  TextView(controls.context) {
  /** The dark ground behind the buttons: what it does, the title does. */
  private val ground: View = controls.findViewById(R.id.exo_controls_background)

  init {
    setTextColor(Color.WHITE)
    setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
    typeface = Typeface.DEFAULT_BOLD
    isSingleLine = true
    ellipsize = TextUtils.TruncateAt.END
    val side = dp(20)
    val top = dp(16)
    setPadding(side, top, side, 0)
    // Clear of a camera in the screen.
    ViewCompat.setOnApplyWindowInsetsListener(this) { _, insets ->
      val cutout = insets.getInsets(WindowInsetsCompat.Type.displayCutout())
      setPadding(side + cutout.left, top + cutout.top, side + cutout.right, 0)
      insets
    }
  }

  private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

  private fun follow(): Boolean {
    val title = controls.player?.mediaMetadata?.title ?: ""
    if (!TextUtils.equals(text, title)) text = title
    alpha = ground.alpha
    visibility = if (title.isEmpty()) GONE else ground.visibility
    return true
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    viewTreeObserver.addOnPreDrawListener(::follow)
  }

  companion object {
    fun addTo(activity: Activity) {
      val controls = activity.findViewById<PlayerControlView>(R.id.exo_controller) ?: return
      // Started again after it was away: it has its title.
      if ((0 until controls.childCount).any { controls.getChildAt(it) is FilmTitle }) return
      controls.addView(
        FilmTitle(controls),
        FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.TOP),
      )
    }
  }
}
