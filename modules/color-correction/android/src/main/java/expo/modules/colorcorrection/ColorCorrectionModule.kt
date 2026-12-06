package expo.modules.colorcorrection

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.provider.Settings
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
      mapOf("enabled" to state.enabled, "mode" to state.mode, "level" to state.level)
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
      val colorCorrection = Intent(COLOR_CORRECTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      try {
        context.startActivity(colorCorrection)
      } catch (_: ActivityNotFoundException) {
        val accessibility = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
        context.startActivity(accessibility.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      }
    }
  }

  companion object {
    private const val COLOR_CORRECTION_SETTINGS =
      "com.android.settings.ACCESSIBILITY_COLOR_SPACE_SETTINGS"
  }
}
