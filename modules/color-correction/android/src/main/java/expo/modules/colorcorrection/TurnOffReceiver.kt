package expo.modules.colorcorrection

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class TurnOffReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    DaltonizerSettings.setEnabled(context, false)
    CorrectionStatusService.sync(context)
  }
}
