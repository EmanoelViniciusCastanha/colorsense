package expo.modules.colorcorrection

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.database.ContentObserver
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper

class CorrectionStatusService : Service() {
  private val observer = object : ContentObserver(Handler(Looper.getMainLooper())) {
    override fun onChange(selfChange: Boolean) {
      refresh()
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onCreate() {
    super.onCreate()
    DaltonizerSettings.observedUris.forEach { uri ->
      contentResolver.registerContentObserver(uri, false, observer)
    }
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val state = DaltonizerSettings.read(this)
    startInForeground(buildNotification(state))
    if (state.enabled != true) stopSelf()
    return START_STICKY
  }

  override fun onDestroy() {
    contentResolver.unregisterContentObserver(observer)
    super.onDestroy()
  }

  private fun refresh() {
    val state = DaltonizerSettings.read(this)
    if (state.enabled != true) {
      stopSelf()
      return
    }
    getSystemService(NotificationManager::class.java).notify(NOTIFICATION_ID, buildNotification(state))
  }

  private fun startInForeground(notification: Notification) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }
  }

  private fun buildNotification(state: DaltonizerState): Notification {
    val open = packageManager.getLaunchIntentForPackage(packageName)?.let { launch ->
      PendingIntent.getActivity(this, 1, launch, PENDING_FLAGS)
    }

    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(
        CHANNEL_ID,
        "Correção de cores",
        NotificationManager.IMPORTANCE_LOW,
      )
      channel.description = "Aviso fixo enquanto a correção de cores do Android está ligada."
      channel.setShowBadge(false)
      getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
      Notification.Builder(this, CHANNEL_ID)
    } else {
      @Suppress("DEPRECATION")
      Notification.Builder(this)
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE)
    }

    return builder
      .setSmallIcon(R.drawable.colorsense_correction_notification)
      .setContentTitle("Correção de cores ligada")
      .setContentText(describe(state))
      .setCategory(Notification.CATEGORY_STATUS)
      .setOngoing(true)
      .setContentIntent(open)
      .addAction(turnOffAction())
      .build()
  }

  private fun turnOffAction(): Notification.Action {
    if (DaltonizerSettings.canWrite(this)) {
      val turnOff = PendingIntent.getBroadcast(
        this,
        0,
        Intent(this, TurnOffReceiver::class.java),
        PENDING_FLAGS,
      )
      return Notification.Action.Builder(null, "Desligar correção", turnOff).build()
    }
    val settings = PendingIntent.getActivity(
      this,
      2,
      SystemScreens.colorCorrectionIntent(this),
      PENDING_FLAGS,
    )
    return Notification.Action.Builder(null, "Desligar nas configurações", settings).build()
  }

  private fun describe(state: DaltonizerState): String {
    val mode = DaltonizerSettings.modeName(state.mode)
    val level = state.level
    if (!DaltonizerSettings.isLevelSupported || level == null || !state.levelFromSystem) return mode
    return "$mode · intensidade $level de ${DaltonizerSettings.MAX_LEVEL}"
  }

  companion object {
    private const val CHANNEL_ID = "colorsense_correction"
    private const val NOTIFICATION_ID = 4107
    private const val PENDING_FLAGS =
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT

    fun sync(context: Context) {
      val intent = Intent(context, CorrectionStatusService::class.java)
      if (DaltonizerSettings.read(context).enabled != true) {
        context.stopService(intent)
        return
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(intent)
      } else {
        context.startService(intent)
      }
    }
  }
}
