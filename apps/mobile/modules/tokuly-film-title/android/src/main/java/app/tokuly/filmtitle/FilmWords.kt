package app.tokuly.filmtitle

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.FrameLayout
import android.widget.TextView
import androidx.annotation.OptIn
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.ui.DefaultTimeBar
import androidx.media3.ui.PlayerControlView
import androidx.media3.ui.R as Media3
import java.util.WeakHashMap

/**
 * The words at the top of media3's controls: the title of the film that plays or, where somebody else drives it
 * (`hold`), that they do. Then the controls that would do nothing are away too.
 */
@OptIn(UnstableApi::class)
@SuppressLint("ViewConstructor")
class FilmWords private constructor(private val controls: PlayerControlView) :
  TextView(controls.context) {
  /** The dark ground behind the buttons: what it does, the words do. */
  private val ground: View = controls.findViewById(Media3.id.exo_controls_background)
  private val timeBar: DefaultTimeBar? = controls.findViewById(Media3.id.exo_progress)
  private val driving = listOf(
    Media3.id.exo_play_pause,
    Media3.id.exo_rew_with_amount,
    Media3.id.exo_ffwd_with_amount,
    Media3.id.exo_settings,
  ).mapNotNull { controls.findViewById<View>(it) }

  private var held = false
  private var cutout = Insets.NONE

  init {
    setTextColor(Color.WHITE)
    typeface = Typeface.DEFAULT_BOLD
    isSingleLine = true
    ellipsize = TextUtils.TruncateAt.END
    compoundDrawablePadding = dp(6)
    gravity = Gravity.CENTER_VERTICAL
    layoutParams = FrameLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT, Gravity.TOP or Gravity.LEFT)
    look()
    // Clear of a camera in the screen.
    ViewCompat.setOnApplyWindowInsetsListener(this) { _, insets ->
      cutout = insets.getInsets(WindowInsetsCompat.Type.displayCutout())
      stand()
      insets
    }
  }

  private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

  /** Large for a title; small on a dark ground of its own for who drives, as over the film in the page. */
  private fun look() {
    setTextSize(TypedValue.COMPLEX_UNIT_SP, if (held) 12f else 18f)
    setCompoundDrawablesRelativeWithIntrinsicBounds(if (held) R.drawable.tokuly_film_held else 0, 0, 0, 0)
    background = if (held) GradientDrawable().apply {
      setColor(Color.argb(166, 0, 0, 0))
      cornerRadius = dp(100).toFloat()
    } else null
    if (held) setPadding(dp(12), dp(6), dp(12), dp(6)) else setPadding(0, 0, 0, 0)
    stand()
  }

  private fun stand() {
    val side = dp(if (held) 12 else 20)
    val top = dp(if (held) 12 else 16)
    (layoutParams as FrameLayout.LayoutParams)
      .setMargins(side + cutout.left, top + cutout.top, side + cutout.right, 0)
    requestLayout()
  }

  /** Before each frame: another film, or another person who drives it, is seen at once. */
  private fun follow(): Boolean {
    val player = controls.player
    val reason = player?.let { holds[it] }
    if (held != (reason != null)) {
      held = reason != null
      look()
      if (!held) drive(true)
    }
    // expo-video makes the bar one to press again whenever it is laid out.
    if (held) drive(false)
    val words = reason ?: player?.mediaMetadata?.title ?: ""
    if (!TextUtils.equals(text, words)) text = words
    alpha = ground.alpha
    visibility = if (words.isEmpty()) GONE else ground.visibility
    return true
  }

  private fun drive(may: Boolean) {
    val wanted = if (may) VISIBLE else GONE
    driving.forEach { if (it.visibility != wanted) it.visibility = wanted }
    if (timeBar == null || timeBar.isEnabled == may) return
    timeBar.isEnabled = may
    timeBar.setScrubberColor(if (may) Color.WHITE else Color.TRANSPARENT)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    viewTreeObserver.addOnPreDrawListener(::follow)
  }

  companion object {
    private val holds = WeakHashMap<Player, String>()

    /** On the main thread, as the frames that read it. */
    fun hold(player: Player, reason: String?) {
      if (reason == null) holds.remove(player) else holds[player] = reason
    }

    fun addTo(activity: Activity) {
      val controls = activity.findViewById<PlayerControlView>(Media3.id.exo_controller) ?: return
      // Started again after it was away: it has its words.
      if ((0 until controls.childCount).any { controls.getChildAt(it) is FilmWords }) return
      controls.addView(FilmWords(controls))
    }
  }
}
