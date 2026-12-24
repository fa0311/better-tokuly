package app.tokuly.crashlog

import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.net.Uri

/** Starts [CrashLog] before the application's own code runs. It provides nothing. */
class CrashLogProvider : ContentProvider() {
  override fun onCreate(): Boolean {
    context?.let { CrashLog.start(it.applicationContext ?: it) }
    return true
  }

  override fun query(uri: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor? = null

  override fun getType(uri: Uri): String? = null

  override fun insert(uri: Uri, values: ContentValues?): Uri? = null

  override fun delete(uri: Uri, s: String?, a: Array<String>?): Int = 0

  override fun update(uri: Uri, values: ContentValues?, s: String?, a: Array<String>?): Int = 0
}
