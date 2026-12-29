package app.tokuly.daywheels

import android.app.DatePickerDialog
import android.content.DialogInterface
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.InsetDrawable
import android.os.Build
import android.view.View
import android.view.ViewGroup
import android.widget.NumberPicker
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.util.Calendar
import java.util.GregorianCalendar
import java.util.Locale

/** Days are `YYYY-MM-DD`, colours `#rrggbb`. */
class Question : Record {
  @Field val day: String = ""
  @Field val earliest: String? = null
  @Field val latest: String? = null
  @Field val confirm: String = ""
  @Field val cancel: String = ""
  @Field val dark: Boolean = false
  @Field val surface: String = ""
  @Field val ink: String = ""
  @Field val brand: String = ""
}

/** Asks for a day on the platform's wheels, in the colours of the app's theme. */
class TokulyDayWheelsModule : Module() {
  private var open: DatePickerDialog? = null

  override fun definition() = ModuleDefinition {
    Name("TokulyDayWheels")

    /** The day that was confirmed, or null when the dialog was put away. */
    AsyncFunction("ask") { asked: Question, promise: Promise -> ask(asked, promise) }.runOnQueue(Queues.MAIN)

    AsyncFunction("dismiss") { open?.dismiss() }.runOnQueue(Queues.MAIN)
  }

  private fun ask(asked: Question, promise: Promise) {
    open?.dismiss()
    var answer: String? = null
    val (year, month, day) = parts(asked.day)
    val dialog = DatePickerDialog(
      appContext.throwingActivity,
      if (asked.dark) R.style.TokulyDayWheelsDark else R.style.TokulyDayWheelsLight,
      { _, y, m, d -> answer = String.format(Locale.ROOT, "%04d-%02d-%02d", y, m + 1, d) },
      year,
      month - 1,
      day
    )
    // The picker reads its bounds on the device's clock: the whole of either day is inside.
    asked.earliest?.let { dialog.datePicker.minDate = moment(it, 0, 0) }
    asked.latest?.let { dialog.datePicker.maxDate = moment(it, 23, 59) }
    dialog.setButton(DialogInterface.BUTTON_POSITIVE, asked.confirm, dialog)
    dialog.setButton(DialogInterface.BUTTON_NEGATIVE, asked.cancel, dialog)
    dialog.setOnDismissListener {
      if (open === dialog) open = null
      promise.resolve(answer)
    }

    val density = dialog.context.resources.displayMetrics.density
    val ground = GradientDrawable().apply {
      setColor(Color.parseColor(asked.surface))
      cornerRadius = 28 * density
    }
    dialog.window?.setBackgroundDrawable(InsetDrawable(ground, (24 * density).toInt()))
    inInk(dialog.datePicker, Color.parseColor(asked.ink))
    open = dialog
    dialog.show()
    for (which in listOf(DialogInterface.BUTTON_POSITIVE, DialogInterface.BUTTON_NEGATIVE)) {
      dialog.getButton(which)?.apply {
        setTextColor(Color.parseColor(asked.brand))
        isAllCaps = false
      }
    }
  }

  /** Before Android 10 a wheel takes no colour: it keeps the light or dark theme's. */
  private fun inInk(view: View, ink: Int) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return
    if (view is NumberPicker) view.textColor = ink
    else if (view is ViewGroup) for (at in 0 until view.childCount) inInk(view.getChildAt(at), ink)
  }

  private fun parts(day: String) = day.split("-").map { it.toInt() }

  private fun moment(day: String, hour: Int, minute: Int): Long {
    val (year, month, date) = parts(day)
    return GregorianCalendar(year, month - 1, date, hour, minute).apply { set(Calendar.SECOND, 0) }.timeInMillis
  }
}
