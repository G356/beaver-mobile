import { defineStore } from 'pinia';
import { getGroupInfoApi, handleGroupJoinRequestApi } from '@/api/group';
import { DsStore } from '@/storage/dsStore';
import { syncManager } from '@/core/datasync/manager';
import { groupMemberBusiness } from '@/core/business/groupMemberBusiness';
import { resolveConversationId, resolveGroupId } from '@/utils/groupId';
import type { IGroupJoinRequestSyncItem } from '@/types/api/group';
import type {
  IGroupInfo,
  IGroupMember,
} from '@/types/ajax/group';
import { preloadFiles } from '@/utils/mediaCache/file';

interface IMemberCache {
  memberList: IGroupMember[];
  lastUpdateTime: number;
}

export const useGroupStore = defineStore('useGroupStore', {
  state: (): {
    groupList: IGroupInfo[],
    groupMap: Map<string, IGroupInfo>,
    _memberMap: Map<string, IMemberCache>,
  } => ({
    /**
     * @description: 群组列表
     */
    groupList: [],
    /**
     * @description: 群组列表Map形式
     */
    groupMap: new Map(),
    /**
     * @description: 群成员Map，key为群组ID
     */
    _memberMap: new Map(),
  }),
  
  getters: {
    /**
     * @description: 根据群组ID获取群组信息
     * @param {string} groupId - 群组ID (实际上是conversationId)
     * @returns {IGroupInfo | undefined} 群组信息
     */
    getGroupById: (state) => (groupId: string): IGroupInfo => {
      const group = state.groupMap.get(groupId);
      if (!group) {
        console.error('当前群组Map keys:', groupId);
      }
      return group;
    },
    
    /**
     * @description: 根据群组ID获取群成员列表
     * @param {string} groupId - 群组ID
     * @returns {IGroupMember[]} 群成员列表
     */
    getMembersByGroupId: (state) => (idOrConversationId: string): IGroupMember[] => {
      const cache =
        state._memberMap.get(idOrConversationId)
        ?? state._memberMap.get(resolveConversationId(idOrConversationId))
        ?? state._memberMap.get(resolveGroupId(idOrConversationId));
      if (!cache) return [];
      return cache.memberList;
    },

    getPendingJoinRequests: () => (idOrConversationId: string): IGroupJoinRequestSyncItem[] => {
      const gid = resolveGroupId(idOrConversationId);
      return DsStore.getPendingJoinRequestsByGroupId(gid);
    },
  },
  
  actions: {
    reset() {
      this.groupList = [];
      this.groupMap = new Map();
      this._memberMap = new Map();
    },

    /**
     * @description: 预加载群组头像
     */
    async preloadGroupAvatars() {
      try {
        const fileNames = this.groupList
          .filter(group => group.fileName)
          .map(group => group.fileName!);
        
        if (fileNames.length > 0) {
          console.log('预加载群组头像:', fileNames.length, '张');
          await preloadFiles(fileNames);
        }
      } catch (error) {
        console.error('预加载群组头像失败:', error);
      }
    },
    
    /**
     * @description: 获取群组列表
     */
    loadFromLocal() {
      const raw = DsStore.getGroups()
      this.groupList = raw.map((g) => ({
        title: String(g.title || ''),
        fileName: String(g.fileName || ''),
        conversationId: String(g.conversationId || g.groupId || ''),
        memberCount: Number(g.memberCount || 0),
      })) as IGroupInfo[]
      this.convertGroupListToMap()
    },

    async refreshFromServer() {
      await syncManager.autoSync({ isBackground: true })
      this.loadFromLocal()
      await this.preloadGroupAvatars()
    },

    updateGroupInfo(idOrConversationId: string) {
      const apiGroupId = resolveGroupId(idOrConversationId);
      return getGroupInfoApi({ groupId: apiGroupId }).then(res => {
        if (res.code === 0) {
          const conversationId =
            res.result.conversationId || resolveConversationId(apiGroupId);
          const updatedGroup: IGroupInfo = {
            title: res.result.title,
            fileName: res.result.fileName,
            memberCount: res.result.memberCount,
            conversationId,
          };
          DsStore.saveGroups([{
            groupId: apiGroupId,
            conversationId,
            title: updatedGroup.title,
            fileName: updatedGroup.fileName,
            memberCount: updatedGroup.memberCount,
          }]);
          this.groupMap.set(conversationId, updatedGroup);
          const index = this.groupList.findIndex(
            group => group.conversationId === conversationId,
          );
          if (index !== -1) {
            this.groupList[index] = updatedGroup;
          } else {
            this.groupList.push(updatedGroup);
          }
          return res;
        }
        return res;
      }).catch(error => {
        console.error('Failed to update group info:', error);
        throw error;
      });
    },

    async handleJoinRequest(
      idOrConversationId: string,
      requestId: number,
      status: 1 | 2,
    ) {
      const res = await handleGroupJoinRequestApi({ requestId, status });
      if (res.code === 0) {
        await this.refreshFromServer();
        const gid = resolveGroupId(idOrConversationId);
        if (res.result?.version) {
          DsStore.upsertSyncStatus('requests', gid, { version: res.result.version });
        }
      }
      return res;
    },
    
    /**
     * @description: 将groupList转换为Map形式
     */
    convertGroupListToMap() {
      const groupMap = new Map();
      this.groupList?.forEach((group: IGroupInfo) => {
        groupMap.set(group.conversationId, group);
      });
      this.groupMap = groupMap;
    },

    /**
     * @description: 获取群成员列表
     * @param {string} groupId - 群组ID
     * @param {boolean} forceUpdate - 是否强制更新
     * @param {number} page - 页码，可选
     * @param {number} limit - 每页数量，可选
     */
    async fetchGroupMembers(idOrConversationId: string) {
      const groupId = resolveGroupId(idOrConversationId)
      const local = DsStore.getSyncStatus('members', groupId)
      const localVersion = local?.version ?? 0
      await groupMemberBusiness.syncGroupMembersByVersion(groupId, localVersion)
      const memberList = groupMemberBusiness.getMembersForUi(groupId)
      const cacheKey = idOrConversationId
      this._memberMap.set(cacheKey, {
        memberList,
        lastUpdateTime: Date.now(),
      })
      if (cacheKey !== groupId) {
        this._memberMap.set(groupId, {
          memberList,
          lastUpdateTime: Date.now(),
        })
      }
      return { code: 0, result: { list: memberList } }
    },

    /**
     * @description: 添加群成员
     * @param {string} groupId - 群组ID
     * @param {IGroupMember[]} members - 要添加的成员列表
     */
    addMembers(groupId: string, members: IGroupMember[]) {
      const cache = this._memberMap.get(groupId);
      if (cache) {
        cache.memberList.push(...members);
        cache.lastUpdateTime = Date.now();
      }
    },

    /**
     * @description: 移除群成员
     * @param {string} groupId - 群组ID
     * @param {string[]} memberIds - 要移除的成员ID列表
     */
    removeMembers(groupId: string, memberIds: string[]) {
      const cache = this._memberMap.get(groupId);
      if (cache) {
        cache.memberList = cache.memberList.filter(member => !memberIds.includes(member.userId));
        cache.lastUpdateTime = Date.now();
      }
    },

    /**
     * @description: 移除群组
     * @param {string} groupId - 群组ID
     */
    removeGroup(idOrConversationId: string) {
      const conversationId = resolveConversationId(idOrConversationId);
      const apiGroupId = resolveGroupId(idOrConversationId);
      this.groupList = this.groupList.filter(
        group => group.conversationId !== conversationId,
      );
      this.groupMap.delete(conversationId);
      this._memberMap.delete(conversationId);
      this._memberMap.delete(apiGroupId);
      DsStore.removeGroupById(apiGroupId);
    },
  },
});

