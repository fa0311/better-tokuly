package app.tokuly.apkinstall

import androidx.core.content.FileProvider

/** Hands the downloaded update to the system installer (`res/xml/tokuly_apk_install_paths.xml`). */
class ApkFileProvider : FileProvider()
