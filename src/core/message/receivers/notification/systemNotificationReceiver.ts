import type { IWsMessage } from '@/types/ws/command'
import { notificationSync } from '@/core/datasync/notification/notificationSync'
import { useNotificationStore } from '@/pinia/notification/notification'
import { refreshTabBarBadges } from '@/app/tabBar/tabBarBadge'

/**
 * @description: 系统通知 WebSocket 接收器
 */
export class SystemNotificationReceiver {
  handleSystemNotification(wsMessage: IWsMessage) {
    console.log('收到系统通知 WS:', wsMessage.content?.data?.type)
    void (async () => {
      await notificationSync.checkAndSync()
      const store = useNotificationStore()
      store.refreshFromLocal()
      refreshTabBarBadges()
    })()
  }
}