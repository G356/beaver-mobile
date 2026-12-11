import { defineStore } from 'pinia'
import { getLocal, removeLocal } from '@/utils/local'
import WsManager from '@/ws-manager/ws'
import { useFriendStore } from '../friend/friend'
import { useConversationStore } from '../conversation/conversation'
import { useMessageStore } from '../message/message'
import { useUserStore } from '../user/user'
import { useGroupStore } from '../group/group'
import { useAiStore } from '../ai/ai'
import { authenticationApi } from '@/api/auth'
import { syncManager } from '@/core/datasync/manager'
import { DsStore } from '@/storage/dsStore'
import { StorageUtil } from '@/shared/utils/storageUtil'
import { useNotificationStore } from '@/pinia/notification/notification'
import { refreshTabBarBadges } from '@/utils/tabBarBadge'
import { useMessageMediaStore } from '@/pinia/messageMedia/messageMedia'
import { useCallStore } from '@/pinia/call/call'

export const useInitStore = defineStore('useInitStore', {
  state: () => ({
    isInitializing: false,
    isInitialized: false,
    initError: null as Error | null,
    authTimer: null as number | null,
  }),

  getters: {
    initStatus: (state) => ({
      isInitializing: state.isInitializing,
      isInitialized: state.isInitialized,
      hasError: !!state.initError,
      error: state.initError,
    }),
  },

  actions: {
    async getAuthentication() {
      const res = await authenticationApi()
      if (res.code !== 0) {
        await this.logoutCleanup()
        uni.reLaunch({ url: '/pages/auth/login/login' })
        throw new Error(res.msg || 'authentication failed')
      }
    },

    resetApp() {
      const stores = {
        user: useUserStore(),
        friend: useFriendStore(),
        conversation: useConversationStore(),
        chat: useMessageStore(),
        group: useGroupStore(),
        ai: useAiStore(),
        notification: useNotificationStore(),
      }
      Object.values(stores).forEach(store => store.$reset())
      useMessageMediaStore().reset()
      useCallStore().reset()
      this.reset()
      WsManager.disconnect()
    },

    startAuthPolling() {
      if (this.authTimer) {
        clearInterval(this.authTimer)
      }
      this.authTimer = setInterval(() => {
        this.getAuthentication()
      }, 10_000) as unknown as number
    },

    stopAuthPolling() {
      if (this.authTimer) {
        clearInterval(this.authTimer)
        this.authTimer = null
      }
    },

    async initApp() {
      if (this.isInitializing || this.isInitialized) {
        return
      }
      this.isInitializing = true
      this.initError = null
      try {
        const token = getLocal('token')
        const userId = getLocal('userId')
        if (!token || !userId) {
          throw new Error('No token found')
        }
        await this.getAuthentication()
        await WsManager.initSocket()
        await syncManager.autoSync()
        const stores = {
          user: useUserStore(),
          friend: useFriendStore(),
          conversation: useConversationStore(),
          chat: useMessageStore(),
          group: useGroupStore(),
        }
        await stores.user.initFromLocal()
        stores.friend.loadFromLocal()
        stores.conversation.loadFromLocal()
        stores.group.loadFromLocal()
        useMessageMediaStore().loadFromLocal()
        useNotificationStore().refreshFromLocal()
        refreshTabBarBadges()
        this.startAuthPolling()
        this.isInitialized = true
      } catch (error) {
        this.initError = error instanceof Error ? error : new Error('Init failed')
        throw error
      } finally {
        this.isInitializing = false
      }
    },

    async refreshData() {
      await syncManager.autoSync({ isBackground: true })
      useConversationStore().loadFromLocal()
      useFriendStore().loadFromLocal()
      const groupStore = useGroupStore()
      groupStore.loadFromLocal()
      await groupStore.preloadGroupAvatars()
      useNotificationStore().refreshFromLocal()
      refreshTabBarBadges()
    },

    reset() {
      this.stopAuthPolling()
      this.isInitialized = false
      this.isInitializing = false
      this.initError = null
    },

    async logoutCleanup() {
      this.stopAuthPolling()
      this.resetApp()
      DsStore.clearUserData()
      StorageUtil.remove('token')
      StorageUtil.remove('userId')
      removeLocal('token')
      removeLocal('userId')
    },

    /** 清理本地缓存并重新拉取（保留登录态，对齐 Flutter clearLocalData） */
    async clearLocalData() {
      DsStore.clearUserData()
      useUserStore().$reset()
      useFriendStore().$reset()
      useConversationStore().$reset()
      useMessageStore().$reset()
      useGroupStore().$reset()
      await syncManager.autoSync()
      useUserStore().initFromLocal()
      useFriendStore().loadFromLocal()
      useConversationStore().loadFromLocal()
      useGroupStore().loadFromLocal()
      useMessageMediaStore().loadFromLocal()
      useNotificationStore().refreshFromLocal()
      refreshTabBarBadges()
    },

    async reinitialize() {
      this.resetApp()
      await this.initApp()
    },

    async cleanup() {
      this.stopAuthPolling()
      this.resetApp()
    },
  },
})