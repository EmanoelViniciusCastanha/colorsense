package expo.modules.colorcorrection

import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import java.util.concurrent.TimeUnit
import rikka.shizuku.Shizuku

internal object ShizukuGrant {
  const val PACKAGE = "moe.shizuku.privileged.api"
  private const val REQUEST_CODE = 4108
  private const val GRANT_TIMEOUT_SECONDS = 15L

  fun isInstalled(context: Context): Boolean =
    try {
      context.packageManager.getPackageInfo(PACKAGE, 0)
      true
    } catch (_: PackageManager.NameNotFoundException) {
      false
    }

  fun status(context: Context): String = when {
    !isInstalled(context) -> "not_installed"
    !Shizuku.pingBinder() -> "not_running"
    Shizuku.isPreV11() -> "outdated"
    Shizuku.checkSelfPermission() != PackageManager.PERMISSION_GRANTED -> "needs_permission"
    else -> "ready"
  }

  fun requestPermission(onResult: (Boolean) -> Unit) {
    val listener = object : Shizuku.OnRequestPermissionResultListener {
      override fun onRequestPermissionResult(requestCode: Int, grantResult: Int) {
        if (requestCode != REQUEST_CODE) return
        Shizuku.removeRequestPermissionResultListener(this)
        onResult(grantResult == PackageManager.PERMISSION_GRANTED)
      }
    }
    Shizuku.addRequestPermissionResultListener(listener)
    Shizuku.requestPermission(REQUEST_CODE)
  }

  fun grantSecureSettings(context: Context): Boolean {
    val command = arrayOf("pm", "grant", context.packageName, DaltonizerSettings.WRITE_SECURE_SETTINGS)
    val newProcess = Shizuku::class.java.getDeclaredMethod(
      "newProcess",
      Array<String>::class.java,
      Array<String>::class.java,
      String::class.java,
    )
    newProcess.isAccessible = true
    val process = newProcess.invoke(null, command, null, null) as Process
    waitWithTimeout(process)
    return DaltonizerSettings.canWrite(context)
  }

  private fun waitWithTimeout(process: Process) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      process.waitFor()
      return
    }
    if (!process.waitFor(GRANT_TIMEOUT_SECONDS, TimeUnit.SECONDS)) process.destroy()
  }
}
