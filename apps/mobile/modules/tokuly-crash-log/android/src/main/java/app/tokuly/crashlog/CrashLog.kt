package app.tokuly.crashlog

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.os.Build
import androidx.annotation.RequiresApi
import java.io.File
import java.io.InputStream
import org.json.JSONObject

/** How the app's process ended when JavaScript could not tell (README.md). */
internal object CrashLog {
  private const val FILE = "tokuly-crash.json"
  private const val PREFERENCES = "tokuly-crash-log"
  private const val SEEN = "seen"
  private const val MAX_FRAMES = 40

  /** An error of JavaScript that ends the app: JavaScript kept it already. */
  private const val FROM_JAVASCRIPT = "com.facebook.react.common.JavascriptException"

  /** From now on an exception nothing catches is written down before the app ends. */
  fun start(context: Context) {
    val release = release(context)
    val before = Thread.getDefaultUncaughtExceptionHandler()
    Thread.setDefaultUncaughtExceptionHandler { thread, thrown ->
      try {
        remember(context, thrown, release)
      } catch (_: Throwable) {
        // Not remembered: the app ends all the same.
      }
      before?.uncaughtException(thread, thrown)
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      try {
        // Handed back with the record of how this process ended: the app may be updated meanwhile.
        manager(context)?.setProcessStateSummary(release.toByteArray())
      } catch (_: RuntimeException) {
        // The record then names no release.
      }
    }
  }

  /** What was remembered since the last time, and forgets it. */
  fun take(context: Context): List<Map<String, String>> {
    val crashes = mutableListOf<Map<String, String>>()
    val file = file(context)
    if (file.exists()) {
      try {
        val kept = JSONObject(file.readText())
        crashes += crash(kept.getString("name"), kept.getString("stack"), kept.getString("release"))
      } catch (_: Exception) {
        // Cut short while it was written.
      }
      file.delete()
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) crashes += exits(context)
    return crashes
  }

  private fun crash(name: String, stack: String, release: String) =
    mapOf("name" to name, "stack" to stack, "release" to release)

  private fun file(context: Context) = File(context.noBackupFilesDir, FILE)

  private fun manager(context: Context) = context.getSystemService(ActivityManager::class.java)

  private fun release(context: Context): String =
    try {
      context.packageManager.getPackageInfo(context.packageName, 0).versionName.orEmpty()
    } catch (_: Exception) {
      ""
    }

  /** The class and the frames of what started it all; never a message, which may hold what somebody typed. */
  private fun remember(context: Context, thrown: Throwable, release: String) {
    val causes = generateSequence(thrown) { it.cause }.take(20).toList()
    if (causes.any { it.javaClass.name == FROM_JAVASCRIPT }) return
    val cause = causes.last()
    val stack = cause.stackTrace.take(MAX_FRAMES).joinToString("\n") { "at $it" }
    file(context).writeText(
      JSONObject(crash(cause.javaClass.name, stack, release)).toString()
    )
  }

  /** The system's records of native crashes and of hangs since the last look. */
  @RequiresApi(Build.VERSION_CODES.R)
  private fun exits(context: Context): List<Map<String, String>> {
    val preferences = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
    val seen = preferences.getLong(SEEN, -1)
    preferences.edit().putLong(SEEN, System.currentTimeMillis()).apply()
    // The first look: what lies before it happened to a version that did not report.
    if (seen < 0) return emptyList()
    val records =
      try {
        manager(context)?.getHistoricalProcessExitReasons(null, 0, 10).orEmpty()
      } catch (_: RuntimeException) {
        emptyList()
      }
    return records.filter { it.timestamp > seen }.mapNotNull { record ->
      val release = record.processStateSummary?.toString(Charsets.UTF_8).orEmpty()
      when (record.reason) {
        ApplicationExitInfo.REASON_CRASH_NATIVE -> crash(signal(record.status), "", release)
        ApplicationExitInfo.REASON_ANR -> {
          val stack =
            try {
              record.traceInputStream?.use(::mainThread).orEmpty()
            } catch (_: Exception) {
              ""
            }
          crash("ANR", stack, release)
        }
        else -> null
      }
    }
  }

  private fun signal(number: Int) =
    when (number) {
      4 -> "SIGILL"
      5 -> "SIGTRAP"
      6 -> "SIGABRT"
      7 -> "SIGBUS"
      8 -> "SIGFPE"
      11 -> "SIGSEGV"
      else -> "NativeCrash"
    }

  /** The frames of the main thread in the system's dump of all threads. */
  private fun mainThread(dump: InputStream): String =
    dump.bufferedReader().useLines { lines ->
      lines
        .dropWhile { !it.startsWith("\"main\"") }
        .takeWhile { it.isNotBlank() }
        .map { it.trim() }
        .filter { it.startsWith("at ") }
        .take(MAX_FRAMES)
        .joinToString("\n")
    }
}
