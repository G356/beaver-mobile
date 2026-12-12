import { defineStore } from 'pinia'
import type { IConversationInfoRes } from '@/types/ajax/chat'
import { chatConversationService } from '@/core/database/services/chat/conversation'
import { syncManager } from '@/core/datasync/manager'

export const useConversationStore = defineStore('useConversationStore', {
  state: () => ({
    _recentChatList: [] as IConversationInfoRes[],
    currentChatId: null as string | null,
  }),

  getters: {
    getRecentChatList: (state) => () => {
      return [...state._recentChatList].sort((a, b) => {
        if (a.is_top !== b.is_top) {
          return b.is_top ? 1 : -1
        }
        return new Date(b.update_at).getTime() - new Date(a.update_at).getTime()
      })
    },

    getConversationInfo: (state) => (conversationId: string) => {
      return state._recentChatList.find(chat => chat.conversationId === conversationId) || null
    },
  },

  actions: {
    reset() {
      this._recentChatList = []
      this.currentChatId = null
    },

    loadFromLocal() {
      this._recentChatList = chatConversationService.buildListForUi()
    },

    async refreshFromServer() {
      await syncManager.autoSync({ isBackground: true })
      this.loadFromLocal()
    },

    setCurrentChat(conversationId: string) {
      this.currentChatId = conversationId
    },

    updateLastMessage(conversationId: string, message: { content: string; timestamp: string }) {
      const idx = this._recentChatList.findIndex(c => c.conversationId === conversationId)
      if (idx !== -1) {
        this._recentChatList[idx].msg_preview = message.content
        this._recentChatList[idx].update_at = message.timestamp
      }
      this.loadFromLocal()
    },

    toggleTopLocal(conversationId: string) {
      const idx = this._recentChatList.findIndex(c => c.conversationId === conversationId)
      if (idx !== -1) {
        this._recentChatList[idx].is_top = !this._recentChatList[idx].is_top
      }
    },
  },
})