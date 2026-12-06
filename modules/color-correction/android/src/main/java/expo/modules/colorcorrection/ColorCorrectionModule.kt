package expo.modules.colorcorrection

import android.content.Context
import android.content.Intent
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ColorCorrectionModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("ColorCorrection")

    Function("canWriteSecureSettings") {
      DaltonizerSettings.canWrite(context)
    }

    Function("isLevelSupported") {
      DaltonizerSettings.isLevelSupported
    }

    Function("getState") {
      val state = DaltonizerSettings.read(context)
      mapOf(
        "enabled" to state.enabled,
        "mode" to state.mode,
        "level" to state.level,
        "levelFromSystem" to state.levelFromSystem,
      )
    }

    Function("setEnabled") { enabled: Boolean ->
      val written = DaltonizerSettings.setEnabled(context, enabled)
      if (written) CorrectionStatusService.sync(context)
      written
    }

    Function("setMode") { mode: Int ->
      DaltonizerSettings.setMode(context, mode)
    }

    Function("setLevel") { level: Int ->
      DaltonizerSettings.setLevel(context, level)
    }

    Function("syncStatusNotification") {
      CorrectionStatusService.sync(context)
    }

    Function("openColorCorrectionSettings") {
      SystemScreens.openColorCorrection(context)
    }

    Function("getShizukuStatus") {
      ShizukuGrant.status(context)
    }

    Function("openShizuku") {
      val launch = context.packageManager.getLaunchIntentForPackage(ShizukuGrant.PACKAGE)
      if (launch != null) {
        context.startActivity(launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      } else {
        SystemScreens.openUri(context, SHIZUKU_STORE, SHIZUKU_DOWNLOAD)
      }
    }

    AsyncFunction("grantWithShizuku") { promise: Promise ->
      val appContext = context.applicationContext
      when (val status = ShizukuGrant.status(appContext)) {
        "ready" -> promise.resolve(grant(appContext))
        "needs_permission" -> ShizukuGrant.requestPermission { allowed ->
          if (!allowed) {
            promise.resolve("denied")
          } else {
            Thread { promise.resolve(grant(appContext)) }.start()
          }
        }
        else -> promise.resolve(status)
      }
    }
  }

  private fun grant(context: Context): String =
    try {
      if (ShizukuGrant.grantSecureSettings(context)) "granted" else "failed"
    } catch (_: Exception) {
      "failed"
    }

  companion object {
    private const val SHIZUKU_STORE = "market://details?id=${ShizukuGrant.PACKAGE}"
    private const val SHIZUKU_DOWNLOAD = "https://shizuku.rikka.app/download/"
  }
}
