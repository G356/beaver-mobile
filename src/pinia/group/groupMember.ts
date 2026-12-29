/**
 * Copyright (c) 2024-2026 Beaver IM Team
 * SPDX-License-Identifier: Apache-2.0
 * Project: beaver-uniapp
 * https://github.com/beaver-im/beaver-uniapp
 *
 * 中文：
 * 本文件为海狸 IM（Beaver IM）开源项目源代码。
 * 版权所有 © 2024-2026 Beaver IM Team，基于 Apache-2.0 协议授权。
 * 禁止删除、篡改或替换本文件头部版权与许可声明。
 * 使用与商业授权说明：https://beaver-im.github.io/beaver-docs/community/license.html
 *
 * English:
 * This file is part of the Beaver IM open-source project.
 * Copyright (c) 2024-2026 Beaver IM Team. Licensed under the Apache License, Version 2.0.
 * Do not remove, alter, or replace this copyright and license header.
 * Usage & commercial licensing: https://beaver-im.github.io/beaver-docs/community/license.html
 */

import { defineStore } from 'pinia'
import type { IGroupMember } from '@/types/ajax/group'
import { groupMemberBusiness } from '@/core/business/group/groupMember'
import { chatSyncStatusService } from '@/core/database/services/chat/syncStatus'
import { resolveConversationId, resolveGroupId } from '@/core/business/group/group'

/** 对标 Flutter GroupMemberStore */
export const useGroupMemberStore = defineStore('useGroupMemberStore', {
  state: () => ({
    memberMap: {} as Record<string, IGroupMember[]>,
    version: 0,
  }),

  getters: {
    getMembersByGroupId: (state) => (idOrConversationId: string): IGroupMember[] => {
      const keys = [
        idOrConversationId,
        resolveConversationId(idOrConversationId),
        resolveGroupId(idOrConversationId),
      ]
      for (const key of keys) {
        const list = state.memberMap[key]
        if (list?.length) {
          return list
        }
      }
      return []
    },
  },

  actions: {
    reset() {
      this.memberMap = {}
      this.version = 0
    },

    privateSetMembers(cacheKey: string, memberList: IGroupMember[]) {
      const next = { ...this.memberMap }
      next[cacheKey] = memberList
      const groupId = resolveGroupId(cacheKey)
      if (groupId !== cacheKey) {
        next[groupId] = memberList
      }
      const conversationId = resolveConversationId(cacheKey)
      if (conversationId !== cacheKey) {
        next[conversationId] = memberList
      }
      this.memberMap = next
      this.version += 1
    },

    async init(idOrConversationId: string) {
      const groupId = resolveGroupId(idOrConversationId)
      if (this.memberMap[groupId]?.length) {
        return
      }
      await this.fetchGroupMembers(idOrConversationId)
    },

    async fetchGroupMembers(idOrConversationId: string) {
      const groupId = resolveGroupId(idOrConversationId)
      const local = chatSyncStatusService.get('members', groupId)
      const localVersion = local?.version ?? 0
      await groupMemberBusiness.syncGroupMembersByVersion(groupId, localVersion)
      const memberList = groupMemberBusiness.getMembersForUi(groupId)
      this.privateSetMembers(idOrConversationId, memberList)
      return { code: 0, result: { list: memberList } }
    },

    async updateMembersByGroupIds(groupIds: string[]) {
      for (const id of groupIds) {
        await this.fetchGroupMembers(id)
      }
    },

    addMembers(groupId: string, members: IGroupMember[]) {
      const existing = this.getMembersByGroupId(groupId)
      this.privateSetMembers(groupId, [...existing, ...members])
    },

    removeMembers(groupId: string, memberIds: string[]) {
      const existing = this.getMembersByGroupId(groupId)
      this.privateSetMembers(
        groupId,
        existing.filter(m => !memberIds.includes(m.userId)),
      )
    },

    clearGroupMembers(idOrConversationId: string) {
      const keys = new Set([
        idOrConversationId,
        resolveConversationId(idOrConversationId),
        resolveGroupId(idOrConversationId),
      ])
      const next = { ...this.memberMap }
      for (const key of keys) {
        delete next[key]
      }
      this.memberMap = next
      this.version += 1
    },
  },
})