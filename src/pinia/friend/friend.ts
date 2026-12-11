import { defineStore } from 'pinia'
import type { IFriendInfo } from '@/types/ajax/friend'
import { DsStore } from '@/storage/dsStore'
import { friendBusiness } from '@/core/business/friendBusiness'
import { syncManager } from '@/core/datasync/manager'
import { preloadFiles } from '@/utils/mediaCache/file'
import { StorageUtil } from '@/shared/utils/storageUtil'
import { parsePrivatePeerId } from '@/utils/conversation'

export const useFriendStore = defineStore('friendStore', {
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
      return DsStore.getFriendVerifies().filter(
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
      this.friendList = DsStore.getFriends()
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