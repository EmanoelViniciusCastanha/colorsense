package expo.modules.colorcorrection

import android.content.ContentResolver
import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings

internal data class DaltonizerState(
  val enabled: Boolean?,
  val mode: Int?,
  val level: Int?,
  val levelFromSystem: Boolean,
)

internal object DaltonizerSettings {
  private const val ENABLED = "accessibility_display_daltonizer_enabled"
  private const val MODE = "accessibility_display_daltonizer"
  private const val LEVEL = "accessibility_display_daltonizer_saturation_level"
  const val WRITE_SECURE_SETTINGS = "android.permission.WRITE_SECURE_SETTINGS"

  private const val PREFERENCES = "colorsense_correction"
  private const val SAVED_LEVEL = "level"

  private const val DEFAULT_MODE = 12
  const val DEFAULT_LEVEL = 7
  const val MIN_LEVEL = 1
  const val MAX_LEVEL = 10

  val observedUris: List<Uri>
    get() = listOf(ENABLED, MODE, LEVEL).map { Settings.Secure.getUriFor(it) }

  val isLevelSupported: Boolean
    get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.VANILLA_ICE_CREAM

  fun canWrite(context: Context): Boolean =
    context.checkSelfPermission(WRITE_SECURE_SETTINGS) == PackageManager.PERMISSION_GRANTED

  fun read(context: Context): DaltonizerState {
    val resolver = context.contentResolver
    val systemLevel = readInt(resolver, LEVEL, DEFAULT_LEVEL)
    val level = systemLevel ?: savedLevel(context)
    return DaltonizerState(
      enabled = readInt(resolver, ENABLED, 0)?.let { it == 1 },
      mode = readInt(resolver, MODE, DEFAULT_MODE),
      level = level?.let { if (it in MIN_LEVEL..MAX_LEVEL) it else DEFAULT_LEVEL },
      levelFromSystem = systemLevel != null,
    )
  }

  fun setEnabled(context: Context, enabled: Boolean): Boolean = write(context) { resolver ->
    Settings.Secure.putInt(resolver, ENABLED, if (enabled) 1 else 0)
  }

  fun setMode(context: Context, mode: Int): Boolean = write(context) { resolver ->
    Settings.Secure.putInt(resolver, MODE, mode)
  }

  fun setLevel(context: Context, level: Int): Boolean {
    val value = level.coerceIn(MIN_LEVEL, MAX_LEVEL)
    val written = write(context) { resolver -> Settings.Secure.putInt(resolver, LEVEL, value) }
    if (written) preferences(context).edit().putInt(SAVED_LEVEL, value).apply()
    return written
  }

  private fun savedLevel(context: Context): Int? {
    val saved = preferences(context)
    return if (saved.contains(SAVED_LEVEL)) saved.getInt(SAVED_LEVEL, DEFAULT_LEVEL) else null
  }

  private fun preferences(context: Context) =
    context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)

  fun modeName(mode: Int?): String = when (mode) {
    11 -> "Protanomalia"
    12 -> "Deuteranomalia"
    13 -> "Tritanomalia"
    else -> "Modo escolhido no sistema"
  }

  private fun readInt(resolver: ContentResolver, key: String, default: Int): Int? =
    try {
      Settings.Secure.getInt(resolver, key, default)
    } catch (_: SecurityException) {
      null
    }

  private inline fun write(context: Context, block: (ContentResolver) -> Unit): Boolean =
    try {
      block(context.contentResolver)
      true
    } catch (_: SecurityException) {
      false
    }
}
