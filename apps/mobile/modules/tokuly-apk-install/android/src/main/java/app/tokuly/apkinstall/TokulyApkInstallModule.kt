package app.tokuly.apkinstall

import android.content.Context
import android.content.Intent
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.content.pm.Signature
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.security.MessageDigest

/**
 * Updating an app installed from GitHub's APK: who installed it, whether it may ask to install
 * packages, the SHA-256 of a downloaded APK and whether it is signed by the same key, and handing
 * it to the system installer. The JS side is `src/platform/apk-install.android.ts`.
 */
class TokulyApkInstallModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("TokulyApkInstall")

    /** The package that installed this app (a store, the system's package installer), or null. */
    Function("installer") {
      val manager = context.packageManager
      try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
          manager.getInstallSourceInfo(context.packageName).installingPackageName
        } else {
          @Suppress("DEPRECATION")
          manager.getInstallerPackageName(context.packageName)
        }
      } catch (_: Exception) {
        null
      }
    }

    /** Whether the person allowed this app to install apps ("install unknown apps"). */
    Function("canInstall") {
      Build.VERSION.SDK_INT < Build.VERSION_CODES.O || context.packageManager.canRequestPackageInstalls()
    }

    /** Opens the system's page where installing apps from this app is allowed. */
    Function("openInstallSettings") {
      val intent =
        Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      (appContext.currentActivity ?: context).startActivity(intent)
    }

    /** The SHA-256 of the file at `uri` (a `file://` URI), lower-case hex. */
    AsyncFunction("sha256") { uri: String ->
      val digest = MessageDigest.getInstance("SHA-256")
      fileOf(uri).inputStream().use { input ->
        val buffer = ByteArray(1 shl 16)
        while (true) {
          val read = input.read(buffer)
          if (read < 0) break
          digest.update(buffer, 0, read)
        }
      }
      digest.digest().joinToString("") { "%02x".format(it) }
    }

    /**
     * Whether the APK at `uri` is this app (the same package) signed by the same key: Android
     * installs an update only over the key it was first installed with.
     */
    AsyncFunction("sameSigner") { uri: String ->
      val manager = context.packageManager
      val archive = archiveInfo(manager, fileOf(uri).path) ?: return@AsyncFunction false
      if (archive.packageName != context.packageName) return@AsyncFunction false
      val installed = installedInfo(manager) ?: return@AsyncFunction false
      val theirs = signersOf(archive)
      theirs.isNotEmpty() && theirs == signersOf(installed)
    }

    /** Hands the APK at `uri` to the system installer, which asks the person to confirm. */
    Function("install") { uri: String ->
      val content =
        FileProvider.getUriForFile(context, "${context.packageName}.apkinstall", fileOf(uri))
      val intent =
        Intent(Intent.ACTION_VIEW)
          .setDataAndType(content, "application/vnd.android.package-archive")
          .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
      (appContext.currentActivity ?: context).startActivity(intent)
    }
  }

  private fun fileOf(uri: String): File = File(Uri.parse(uri).path ?: uri)

  private fun archiveInfo(manager: PackageManager, path: String): PackageInfo? =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      manager.getPackageArchiveInfo(path, PackageManager.GET_SIGNING_CERTIFICATES)
    } else {
      @Suppress("DEPRECATION")
      manager.getPackageArchiveInfo(path, PackageManager.GET_SIGNATURES)
    }

  private fun installedInfo(manager: PackageManager): PackageInfo? =
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        manager.getPackageInfo(context.packageName, PackageManager.GET_SIGNING_CERTIFICATES)
      } else {
        @Suppress("DEPRECATION")
        manager.getPackageInfo(context.packageName, PackageManager.GET_SIGNATURES)
      }
    } catch (_: PackageManager.NameNotFoundException) {
      null
    }

  private fun signersOf(info: PackageInfo): Set<String> {
    val signatures: Array<Signature>? =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        info.signingInfo?.let { if (it.hasMultipleSigners()) it.apkContentsSigners else it.signingCertificateHistory }
      } else {
        @Suppress("DEPRECATION")
        info.signatures
      }
    return signatures.orEmpty().map { it.toCharsString() }.toSet()
  }
}
