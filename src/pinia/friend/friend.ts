import { defineStore } from 'pinia'
import type { IFriendInfo } from '@/types/ajax/friend'
import { friendService } from '@/core/database/services/friend/friend'
import { friendVerifyService } from '@/core/database/services/friend/friendVerify'
import { friendBusiness } from '@/core/business/friend/friend'
import { syncManager } from '@/core/datasync/manager'
import { preloadFiles } from '@/utils/file/cache'
import { StorageUtil } from '@/utils/storage/storageUtil'
import { parsePrivatePeerId } from '@/core/business/chat/conversation'

export const useFriendStore = defineStore('useFriendStore', {
  state: (): { friendList: IFriendInfo[] } => ({
    friendList: [],
  }),

  getters: {
    humanFriendList: (state) =>
      state.friendList.filter(f => (f.userType ?? 1) === 1),

    robotFriendList: (state) =>
      state.friendList.filter(f => (f.userType ?? 1) !== 1),

    pendingVerifyUnread: () => {
      const selfId = StorageUtil.getString('userId')
      return friendVerifyService.list().filter(
        v => v.revUserId === selfId && v.status === 0,
      ).length
    },

    getFriendByUserId: (state) => (userId: string) =>
      state.friendList.find(friend => friend.userId === userId),

    getFriendByConversationId: (state) => (conversationId: string) => {
      const hit = state.friendList.find(f => f.conversationId === conversationId)
      if (hit) {
        return hit
      }
      const selfId = StorageUtil.getString('userId')
      const peerId = selfId ? parsePrivatePeerId(conversationId, selfId) : null
      if (peerId) {
        return state.friendList.find(f => f.userId === peerId)
      }
      return undefined
    },
  },

  actions: {
    reset() {
      this.friendList = []
    },

    loadFromLocal() {
      friendBusiness.refreshFriendsCache()
      this.friendList = friendService.listUi()
    },

    async refreshFromServer() {
      await syncManager.autoSync({ isBackground: true })
      this.loadFromLocal()
    },

    async preloadFriendAvatars() {
      const fileNames = this.friendList.map(f => f.fileName).filter(Boolean)
      if (fileNames.length) {
        await preloadFiles(fileNames)
      }
    },
  },
})