package expo.modules.colorcorrection

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings

internal object SystemScreens {
  private const val COLOR_CORRECTION_SETTINGS =
    "com.android.settings.ACCESSIBILITY_COLOR_SPACE_SETTINGS"

  fun colorCorrectionIntent(context: Context): Intent {
    val colorCorrection = Intent(COLOR_CORRECTION_SETTINGS)
    val target = if (colorCorrection.resolveActivity(context.packageManager) != null) {
      colorCorrection
    } else {
      Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
    }
    return target.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
  }

  fun openColorCorrection(context: Context) {
    context.startActivity(colorCorrectionIntent(context))
  }

  fun openUri(context: Context, primary: String, fallback: String) {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(primary)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
      context.startActivity(intent)
    } catch (_: ActivityNotFoundException) {
      val web = Intent(Intent.ACTION_VIEW, Uri.parse(fallback)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      context.startActivity(web)
    }
  }
}
