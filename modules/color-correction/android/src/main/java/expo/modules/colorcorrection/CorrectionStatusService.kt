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
    if (!state.enabled) stopSelf()
    return START_STICKY
  }

  override fun onDestroy() {
    contentResolver.unregisterContentObserver(observer)
    super.onDestroy()
  }

  private fun refresh() {
    val state = DaltonizerSettings.read(this)
    if (!state.enabled) {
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
    val turnOff = PendingIntent.getBroadcast(
      this,
      0,
      Intent(this, TurnOffReceiver::class.java),
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )
    val open = packageManager.getLaunchIntentForPackage(packageName)?.let { launch ->
      PendingIntent.getActivity(
        this,
        1,
        launch,
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
      )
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

    val action = Notification.Action.Builder(null, "Desligar correção", turnOff).build()
    return builder
      .setSmallIcon(R.drawable.colorsense_correction_notification)
      .setContentTitle("Correção de cores ligada")
      .setContentText(describe(state))
      .setCategory(Notification.CATEGORY_STATUS)
      .setOngoing(true)
      .setContentIntent(open)
      .addAction(action)
      .build()
  }

  private fun describe(state: DaltonizerState): String {
    val mode = DaltonizerSettings.modeName(state.mode)
    if (!DaltonizerSettings.isLevelSupported) return mode
    return "$mode · intensidade ${state.level} de ${DaltonizerSettings.MAX_LEVEL}"
  }

  companion object {
    private const val CHANNEL_ID = "colorsense_correction"
    private const val NOTIFICATION_ID = 4107

    fun sync(context: Context) {
      val state = DaltonizerSettings.read(context)
      val intent = Intent(context, CorrectionStatusService::class.java)
      if (!state.enabled || !DaltonizerSettings.canWrite(context)) {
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
